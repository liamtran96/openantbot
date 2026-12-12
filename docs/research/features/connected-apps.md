# Connected apps: the connector service, the proxy, grants, sign-in and sends

Feature rows of [`../reference-features.md`](../reference-features.md),
group 3:

- `composio.md` (row 295), without the app events.
- `cloudflare/composio-broker/README.md` (row 480), only as far as the local
  server talks to the broker.
- `connected-apps-oauth.md` (row 346): the sign-in and its recovery.
- "Connector grants for each bot, by exact tool name" (row 89).
- "Connector grants by verb class" (row 90).
- "A bot can be kept to some accounts of a connected app" (row 513).
- The docs site pages `connected-apps/` (row 477).

Step 16 of [`../../plan/README.md`](../../plan/README.md). Crate:
`bot-engine`, with types in `bot-protocol` and the bot grants in `bot-core`
(section 7).

- **Reference commit:** twelve commits.
  - `3597bf62b6` (2026-12-10, the tag v0.1.201): the section "Changes up
    to `3597bf62b6` (v0.1.200 and v0.1.201)" at the end of this file, and
    each statement marked "(changed in v0.1.201)". This update read four
    owned commits of batch 26: `3d05444ccd` (a bot cannot remove a
    connection), `1b9ba67698` (the old broker address is the same
    service), `d60a95ba58` (the @ tag of a connected app) and
    `8a0971f7ff` (the fit of a JSON-encoded list). It read the backend
    only. The catch-up after batch 26 added point 11 of that section:
    the notes of the store and team worktrees.
  - `551b3a887f` (2026-12-08, `main` after the tag v0.1.199): the section
    "Changes up to `551b3a887f` (v0.1.199 and after)" at the end of this
    file, and each statement marked "(changed in v0.1.199)". This update
    read three owned commits of batch 25: the broker part of `016ad5873d`
    (the sign-up limit counts an IPv6 caller by its /64), `68d1b50d7e`
    (the idle sweep of app triggers) and `96bbe8b7ef` (the timing of the
    broker tests). It read the backend only.
  - `741b0e8684` (2026-12-07, `main` after the tag v0.1.198, with no
    release yet): the section "Changes up to `741b0e8684` (after
    v0.1.198)" at the end of this file, and each statement marked
    "(changed after v0.1.198)". This update read three owned commits of
    batch 24: `f3d952b8d1` (the sign-up limit of the broker),
    `f5983d4a0b` (the list of published sites) and the connect-card part
    of `7b94f66a10` (a routine question that waits for an app). It read
    the backend only.
  - `68e42e6e61` (2026-12-06, the tag v0.1.198): the section "Changes up to
    `68e42e6e61` (v0.1.198)" and each statement marked "(changed in
    v0.1.198)". Updated on 2026-12-06 to commit `68e42e6e61`, the tag
    v0.1.198. This update read only the commits of the range
    `2bd09a761d..68e42e6e61` that worktree `update-link-apps-198` owns:
    `4dd22cbbb6` (Sign in with Composio and the personal key) and
    `29501fc6a8` (its fix). It read the backend only.
  - `2bd09a761d` (2026-12-05, the tag v0.1.197): the section "Changes up to
    `2bd09a761d` (v0.1.197)" and each statement marked "(changed in
    v0.1.196)". One reader read the owned commit `9105c89f62` of batch 21.
  - `238f2c67e` (2026-11-29, the version commit of v0.1.187, and the tag of
    the release v0.1.187 (changed after v0.1.187)): the changes of the section "Changes up to
    `238f2c67e` (v0.1.187)" and each statement that a change corrects. One
    reader read the commits from `96ff84455` to `238f2c67e` that change the
    files that this file cites.
  - `96ff84455` (2026-11-26): all the other parts. Each other line number
    is at that commit.
  - `fa1a92378` (2026-11-30, after v0.1.187): the section "Changes up to
    `fa1a92378` (after v0.1.187)" and each statement marked "(changed after
    v0.1.187)".
  - `54a74441f` (2026-12-01, the tag of the release v0.1.190): the section
    "Changes up to `54a74441f` (v0.1.190)" and each statement marked
    "(changed in v0.1.190)", "(new in v0.1.190)" or "(added in
    v0.1.190)". These are the drafts and the file attachments
    of the Email app.
  - `b73c43d5e` (2026-12-01, the tag of the release v0.1.192): the section
    "Changes up to `b73c43d5e` (v0.1.192)" and each statement marked
    "(changed in v0.1.192)". Updated on 2026-12-03 to this commit. The
    section also gives the lines that moved in this range.
  - `eb9059671` (2026-12-03, the release merge #8451 and the tag of the
    release v0.1.193): the section "Changes up to `eb9059671` (v0.1.193)"
    and each statement marked "(changed in v0.1.193)". The section also
    gives the lines that moved in this range.
  - `26a102f16` (2026-12-05, the tag of the release v0.1.195): the section
    "Changes up to `26a102f16` (v0.1.195)" and each statement marked
    "(changed in v0.1.195)", "(changed in v0.1.194)" or "(new in
    v0.1.194)". The section covers v0.1.194 and v0.1.195. Updated on 2026-12-05 to commit `26a102f16`,
    the tag v0.1.195. The section also gives the lines that moved in this
    range.
  - `68e42e6e61`, batch 23 (2026-12-07): the section "Changes up to
    `68e42e6e61` (v0.1.198), batch 23" at the end of this file. It checks
    the notes that batches 20, 21 and 22 left for this file, at the tag
    v0.1.198.

All paths are in the reference project unless a line says "ours". The
`enterprise/` directory was not opened. Nine subagents read nine groups of
files, about 120 files in all. The main session checked 30 key claims
against the code. Section 9 lists what is not checked.

In quoted text from the reference project, `<product>` replaces the product
name of the reference project. Environment variable names (`OMB_…`) and the
`omb-retry-` alias stay as identifiers.

## What this file adds to earlier research

- [`custom-mcp-servers.md`](custom-mcp-servers.md) has the person's own MCP
  servers, the MCP gate, the remote proxy, OAuth sign-in to an MCP server
  and the Sign in card. Section 5.4 of that file says that the Sign in card
  reuses the connector card. This file adds the connector card for apps
  (section 5.2), the connector service behind it, and the grants of apps.
- [`agent-tools.md`](agent-tools.md) has the tool directory and the tool
  budget. The "three small tools" of v0.1.101 are that directory
  (`search_tools`, `describe_tool`, `call_tool`, `agent-tools.md:70`,
  `:941`, `:957`), for engines that cannot search tools. This file adds the
  share of the budget that the connector proxy reads (section 3.4).
- [`approval-cards.md`](approval-cards.md) has the "Send on your behalf?"
  card, its 9-minute limit and `outbound.ts` (`approval-cards.md:161`,
  `:194`, `:550`). This file adds only how a send through an app reaches
  that card (section 3.9).
- [`approval-levels.md`](approval-levels.md) has `autoVerdict`. This file
  adds one fact: an Email app send at Full access does not read the bot's
  send rule (section 3.9, section 8).
- [`automations.md`](automations.md) has the app events. This file gives
  only the border: an app automation names a connected `accountId`, and the
  account limit of a bot also limits its automations (`docs/composio.md:103`).

**Lines of our documents that this file corrects:**

| Our file and line | It says | At `96ff84455` |
|---|---|---|
| `docs/decisions.md` D12 | "A person saves their own Composio project key. The server then keeps one Composio session and gives its MCP endpoint to the engine" | Not an error, because D12 is our choice. It differs from the reference, and no decision marks the difference. In the reference the engine never gets the Composio endpoint, so the key never reaches a process that the engine starts. The engine gets a stdio bridge with a loopback token only. The bridge talks to a relay route of the server, and the relay runs every check (`server/composio.ts:247-248`, `server/index.ts:14144-14314`). The managed broker, not the key, is the default of the reference (`server/composio.ts:143-147`). D12 gives its reason for no broker. P230 corrects only the paths of D12 |
| `docs/comparison.md:137` | "One project key, one stable user identifier, one Tool Router Session" | True only for the "self-hosted" mode. The managed mode holds a broker token and no key (`server/composio-broker-access.ts:13-58`) |
| `docs/comparison.md:138` | the proxy "checks the grant again on each call" | The proxy only trims the tool list. "call-time enforcement stays the authority" (`server/connector-advertisement.ts:1-2`). The check is in the relay route (`server/index.ts:14175-14250`) |
| `docs/research/reference-features.md:90` | grants by verb class: "superseded, not built" | The five-class stored grant of the plan is superseded. A two-class grant (read, or read and write) for each app is built and enforced (`packages/phone-protocol/src/connector-scopes.ts:1-4`, `:99-110`). Five verb classes live on as chips that select tools in the UI (`src/lib/connector-grants.ts:3-22`) |
| `docs/research/reference-features.md:295` | `composio.md` is "partial" | This file covers it, without the app events |

**Documents of the reference project that the code contradicts:**

| Document | It says | The code |
|---|---|---|
| `docs/composio.md:93`, `apps/docs/content/docs/connected-apps/multiple-accounts.mdx:23` | five usable accounts for each app | 10 (`server/composio-session.ts:41`, and the broker `cloudflare/composio-broker/src/index.ts:109`) |
| `multiple-accounts.mdx:25-27` | "Grants apply to tools, not accounts". Use a separate installation to keep a bot away from an account | A bot can be kept to some accounts (`packages/phone-protocol/src/connector-scopes.ts:106-107`, `src/components/bot-settings/AccessSection.tsx:905-916`) |
| `docs/composio.md:252` | seven named mail and calendar tools | Nine (`server/connector-app-tools.ts:45-176`) |
| `docs/composio.md:5-15` | the packaged desktop app needs a pasted key | The packaged app registers with the managed broker. A key is optional (`electron/managed-composio.mjs:112-120`) |
| `docs/composio.md:9`, `index.mdx:31`, `src/locales/en.json:6109` | three different places for the key field | The UI text points to "Settings → AI → Other services" (`shared/connector-availability.ts:22-28`) |
| `54a74441f:server/email/README.md:5`, the test title `54a74441f:server/email/drafts-attachments.test.ts:35` (added in v0.1.190) | the Drafts folder is the one that the server marks `\Drafts`, else one named Drafts, else "the mailbox named with mailbox" | The named mailbox comes first, before the `\Drafts` mark (`54a74441f:server/email/client.ts:470-473`, and the same test at `:39`) |

## 1. In short

A **connected app** is an outside service, such as Gmail, Slack or GitHub,
that a bot can use with the person's own account. The person signs in to the
app one time. Then a bot reads mail, posts a message or opens an issue
through tools.

The reference project does not keep the app passwords or tokens. A
**connector service**, Composio, keeps them. Composio holds the OAuth tokens
of the provider (Google, Slack and the others) and runs each tool call
against the provider.

These terms are used in this file:

- **Toolkit** or **app**: one service in Composio, named by a **slug** such
  as `gmail`. A **tool** is one action of a toolkit, named in upper case, such
  as `GMAIL_SEND_EMAIL`.
- **Connected account**: one sign-in of one person to one app, with an id
  such as `ca_…`, an optional **alias** (a label such as `work`) and a status
  (`ACTIVE`, `INITIATED`, `EXPIRED` and others). One app can have up to 10.
- **Project key**: the secret key of a Composio project. It starts with
  `ak_`. A person who has one runs in **self-hosted** mode.
- **Personal key** (new in v0.1.198): a key of one person, not of one
  project. It starts with `uak_`. It opens the person's **Composio For
  You** apps, the apps that the person connected in Composio's own tools.
  It also runs in self-hosted mode, but the server holds it back on a
  shared server or while a guest is signed in
  (`68e42e6e61:server/composio-session.ts:59-96`). "Sign in with
  Composio" gets one from the browser. The section "Changes up to
  `68e42e6e61` (v0.1.198)" has the details.
- **Managed broker**: a service on Cloudflare that the reference project
  operates. It holds the project key of the reference project. Each
  installation of the app gets a **broker token** (64 hex characters). An app
  without a project key runs in **managed** mode with that token.
- **Composio user**: the identity in Composio that owns the connected
  accounts. Each installation has one, with an id such as `<product>_<uuid>`.
- **Session** (Tool Router Session): an object in Composio that gives one MCP
  endpoint for one Composio user. The project-key mode keeps one Session and
  reuses it.
- **Bridge** or **connector proxy**: a small stdio MCP server
  (`server/connector-proxy.ts`). The engine starts it for each turn. It
  forwards each MCP frame to the **relay**, a route of the server.
- **Relay**: the route `POST /api/internal/connectors/mcp`. It checks each
  call against the grants of the bot and then sends it to Composio or to the
  broker.
- **Meta tools**: tools of Composio that are not app actions:
  `COMPOSIO_SEARCH_TOOLS`, `COMPOSIO_GET_TOOL_SCHEMAS`,
  `COMPOSIO_MULTI_EXECUTE_TOOL` (runs one or more app tools in one call) and
  `COMPOSIO_MANAGE_CONNECTIONS` (starts a sign-in). Since v0.1.201 a
  routine script never calls them (see the section "Changes up to
  `3597bf62b6`", point 9).
- **Grants**: what one bot may do with the connected apps. There are three
  layers on the bot record:
  - `composio`: a switch. `false` turns all apps off for the bot.
  - `connectorTools`: exact tool names (or `"*"`) for each app.
  - `connectorScopes`: for each app, "read" or "write", and optionally the
    connected-account ids that the bot may use ("Accounts this bot may use").
- **Connector card**: a chat message that asks the person to connect an app.
  The model never writes or sees the sign-in address.
- **Send**: a call that reaches a person outside the app or moves money, such
  as `GMAIL_SEND_EMAIL`. Below Full access a send waits for the "Send on your
  behalf?" card.

The design has three trust zones:

1. The **engine** and the bridge get only a loopback token for one turn.
2. The **server** holds the project key or the broker token, checks every
   call and writes every allow and deny to the decision log.
3. **Composio** (or the broker in front of it) holds the provider tokens.

## Changes up to `238f2c67e` (v0.1.187)

From `96ff84455` to `238f2c67e`, the 11 rows of the table change this
feature. Each line number in this section is at `238f2c67e`. "Tag" gives
the first release that has the commit (`git tag --contains`). "after
v0.1.186" means that no release has the commit yet: it comes in v0.1.187.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The ACP family and the Muse Code path mount the person's own MCP servers before `composio` and `own_apps`. So the engine lists the tools of a dedicated server first, and the rest of a tool budget goes to that server first. The Claude driver keeps the bridge before the person's servers | `eb4538713`; `97da560c9` | after v0.1.186 | `server/drivers/turn-mcp.ts:33-58`; test `server/drivers/turn-mcp.test.ts:134-168`; `server/drivers/claude.ts:960`, `:1005-1009` | 3.4 (point 6) |
| A bot page can call the connector tools that it declares, outside a turn, through a new "connector gate". The gate runs the grant checks of the relay, chooses the installation and the account, and runs a change only at Full access after a click | `3529752e9` | v0.1.184 | `server/connector-gate.ts:1-7`, `:197-291`, `:324-359`; `server/host/connector-gate-host.ts:18-48`; `server/routes/chat-apps.ts:145-160`; `server/routes/bot-page-rpc.ts:101-115`; `packages/phone-protocol/src/app.ts:44-54` | 3.9, 4.4, and the text below |
| The tool list of the grant picker marks a tool `readOnly` when its own annotations say `readOnlyHint` and not `destructiveHint` | `3529752e9` | v0.1.184 | `server/composio.ts:518-520`, `:623-626` | 3.10 (point 3) |
| The bridge fits its tool list into its share of a byte budget for all MCP tools of a session, and records the list in a file for the next session. This is for the Antigravity CLI. No tool is removed | `b2e662007` | v0.1.184 | `server/connector-proxy.ts:270-274`; `server/tool-list-share.ts:10-13`, `:35-68` | 3.4 (point 7), 3.5 (point 3) |
| The bridge reads a JSON-RPC frame that contains U+2028 or U+2029 as one line. A close of stdin still ends the process with code 0 | `d0d95ebe9` | v0.1.182 | `server/connector-proxy.ts:398-433` | none |
| `gmail.create_draft` needs only `to` and `body`. For a reply, the bot gives `thread_id` and no subject, because "a subject on a reply starts a new thread and the draft leaves the conversation" | `829f09735` | after v0.1.186 | `server/connector-app-tools.ts:76-95`, `:119`, `:124` | 3.8 (table) |
| The send rule by tool name also reads the flat ACP form `mcp_<server>_<tool>`. For an ACP tool named `other`, it reads the name from a summary "Run mcp_…" | `45605c8f9`, `65780d818` | v0.1.186 | `packages/phone-protocol/src/outbound.ts:43`, `:70-78`, `:94`, `:102-128`; `server/auto-approve.ts:106-107`, `:116` | 3.9 (point 11) |
| A connector card can have `source: "github"`: the GitHub sign-in after a clone, a fetch or a push failed. The Apps page and the member page show a GitHub row | `2bc18664c`, `85b08241f`, `a679d29e2` | v0.1.181 | `packages/phone-protocol/src/connector-card.ts:2-9`; `src/components/ConnectorCard.tsx:24-26`; `src/components/PluginsPanel.tsx:748`, `:795-796`; `src/components/MemberApps.tsx:100` | 4.4, 5.2 |
| The server reads of Gmail and Outlook keep the unread state of each message, for the brief | `e3fbb218a` | after v0.1.186 | `server/connected-reads.ts:44-45`, `:53`, `:263-266`, `:349`, `:643`, `:654` | 3.8 (point 6) |
| A saved project key loses the white space around it when it is saved | `88a285945` | v0.1.184 | `server/config.ts:40`, `:345` | 3.1 (point 4) |
| CI deploys the broker after each push to `main` and each nightly run | `09adc3db6` | v0.1.182 | `cloudflare/composio-broker/README.md:18-23` | none |

The relay route did not change. Its text at `238f2c67e` is the same as at
`96ff84455`, 12 lines higher (`server/index.ts:14132-14302`). The card
routes are at `server/index.ts:14720-14779`, the mount at `:7786-7788` and
the catch of a room turn at `:9654-9667`.

The reader checked these commits and found no change to this feature. Each
one changes a cited large file outside the connector code (`server/index.ts`,
`server/config.ts`, `server/store.ts`, `server/request-auth.ts`,
`server/routes/bot-patch.ts`, `server/routes/config.ts`,
`electron/main.mjs`, `packages/phone-protocol/src/wire.ts` and others):
`c92fe0490`, `1b5e01402`, `c01144826`, `ffcc35816`, `85e601a5f`,
`1285b539e`, `0e11a1235`, `551141570`, `46f016125`, `cb72ca1c5`,
`248379166`, `77d4299e6`, `fe523aca3`, `cc9130bad`, `ddf029569`,
`ac54faf2d`, `c78830043`, `07490c70c`, `13a7a61be`, `4a62e5856`,
`12c869ea5`, `2cce85db6`, `ac3889709`, `9894cccea`, `7e2e6863d`,
`ea5500065`, `a63ca89f1`, `8f812a76f`, `cb1d803f3`, `f4bb2a7f1`,
`e9f49a288`, `869a1023c`, `a04eb5224`, `7ed5130fd`, `c7cee3fc0`,
`cc0bf24d8`, `cff193448`, `257794a69`. The commits `b66e84ee3`,
`08fc34c51`, `68991787a` and `aaaaf18c8` change
`server/tool-schema-profile.ts`, which belongs to the tool budget. The
commits `e60bfef8a` and `09a4d73cb` change other parts of
`server/drivers/turn-mcp.ts`.

**The mount order** (`eb4538713`, issue #4119). At `96ff84455` the order
was `agents`, `composio`, the own-apps server, `browser`, `data`, `email`,
`device`, `computer`, then the person's servers. A person had a dedicated
server (a Gitea server in the issue), but the model chose `composio_*`
tools, because the engine lists the tools in mount order. When a provider
refused a long tool list and the turn tried again with a budget, the
connector pack also took the rest of the budget first. Now, in
`turnStdioMcpServers`:

1. The built-in servers mount first: `agents`, `browser`, `data`, `email`,
   `device`, `computer` (`server/drivers/turn-mcp.ts:33-39`).
2. The person's servers mount next (`:43-55`).
3. `composio` and `own_apps` mount last, "the fallback when no dedicated
   server covers a call" (`:56-58`).
4. A person's server named `composio` or `own_apps` is skipped only when
   the turn has that bridge (`:44-46`). This is the rule of `96ff84455`.
   `eb4538713` skipped the two names always, and `97da560c9` put the old
   rule back.

The test gives a budget of the agents tools plus 3. `browser`, `data` and
the person's server `notes` get 1 tool each, and `composio` gets 0
(`server/drivers/turn-mcp.test.ts:147-153`). The Claude driver has its own
mount code, and it still mounts the bridge (`server/drivers/claude.ts:960`)
before the person's servers (`:1005-1009`).

**The connector gate** (`3529752e9`). A bot page names connector tools in
`show_html` `uses`, one by one, as `"gmail:GMAIL_FETCH_EMAILS"` or
`"mcp:<server>:<tool>"`. It can name at most 8 apps or servers and 24 tools
(`packages/phone-protocol/src/app.ts:44-46`). The page calls
`<app>/connectors/call` and `<app>/connectors/list`. The chat apps research
has the page side ([`chat-apps-and-tables.md`](chat-apps-and-tables.md)
section 3.10). The comment of the gate gives its rule: "such a call is
never allowed more than the bot's own turn would be"
(`server/connector-gate.ts:1-7`). A call of a connected app goes through
these steps:

1. The route refuses a viewer who cannot chat with or edit the bot, a room,
   and a confined conversation: the conversation of a guest or of a
   read-and-draft run (`server/routes/chat-apps.ts:125-128`, `:145-152`).
2. The tool must be declared by its exact name (`server/connector-gate.ts:329-332`).
   The arguments are one object of at most 64 KiB (`:333-335`).
3. Two rate limits apply: 30 calls each minute for each page, and 60 each
   minute for each bot and app (`:338-341`, `app.ts:53-54`). One limit of
   60 s holds for the checks and for the call (`:342-350`).
4. The grant check is the check of the relay: apps on for the bot, a
   configured mode, the bot's tool selection, the managed policy,
   `connectorTools` and `connectorScopes` (`:211-222`). The server chooses
   the installation: the shared one, or on a Team Cloud the person's own
   for an app with the scope `person`
   (`server/host/connector-gate-host.ts:25-46`).
5. The server chooses the account: one that the bot may use, else the
   newest active one (`server/connector-gate.ts:253-256`). The page never
   names an account.
6. A tool that the Composio listing marks read-only runs at once (`:257`).
   Any other tool needs Full access, then the send rule of the bot for a
   send by name, then a click in the page in the last moments (`:197-206`,
   `:258-262`). The host bridge sets the click as `engaged` and drops a
   value that the page sends. The server reads it from the request body
   (`server/routes/bot-page-rpc.ts:106`).
7. The server reads the bot again just before the call (`:264-265`). It
   sends a change one time only. Only a read is sent again on a fresh
   session (`:272-274`).
8. The answer is cut to 512 KiB (`:129-154`, `app.ts:50`). Each call writes
   one log line and one decision row with `source: "connector-scope"` and
   `rule: "outside-turn:<app>"`, and never its arguments (`:179-194`).

The gate shows no card. A call that a turn would ask about is refused with
its reason (`:6-7`). The gate has no file upload and no "Send on your
behalf?" card.

## Changes up to `fa1a92378` (after v0.1.187)

From `238f2c67e` (the tag v0.1.187) to `fa1a92378` (2026-11-30), the row of
the table changes this feature. Each line number in this section is at
`fa1a92378`. No release has the commit yet, so the Tag column says "after
v0.1.187". The commit `49b9ec2b5` has the date 2026-11-24, but `238f2c67e`
does not contain it (`git merge-base --is-ancestor`). It came into the main
branch with the merge `224b7f1a7`, after the tag. This file was read
before at `238f2c67e`, so no commit before it is open.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The system prompt of a room member turn gets the part "Connected apps" when the bridge is mounted: `composioSystemPrompt` of the bot's `connectorTools`, then `describeConnectorScopes` of its `connectorScopes`. Before, only a direct turn and the prompt preview had this part, so a room member got the bridge tools with no instructions and no scope sentence | `49b9ec2b5` | after v0.1.187 | `server/index.ts:10012`, `:8239`, `:2929`; `server/system-prompt.ts:265`; `packages/phone-protocol/src/connector-scopes.ts:138`; test `server/connected-app-tools.e2e.test.ts:194-230` | 3.4 (point 9) |

The reader checked `b239a0fc6` and `a5e917ba1` (a sweep removes a room
speaker entry that no live turn holds) and found no change to this
feature. [`bot-coordination.md`](bot-coordination.md) has them.

**The room part.** The room member turn builds its own list of prompt
parts, `roomSystem` (`server/index.ts:10004`). The new part reads the bot
record `readyBot` (`:10012`), which the turn reads again after the bridge
is mounted (`:9644-9646`, `:9664`). A direct turn reads `liveBot ?? bot`
(`:8239`). The prompt preview reads `bot` and has its own condition: the
engine capability `composioMcp`, `bot.composio !== false` and a configured
mode (`:2929`). The two turns read `integrations.composio`, so the part is
there only when the bridge is mounted. The new test makes a room with one
bot that has Gmail at "read". It checks that the system prompt has
"gmail.search_emails", "This bot may use only these connected apps: gmail
(read only)" and "COMPOSIO_SEARCH_TOOLS"
(`server/connected-app-tools.e2e.test.ts:206`, `:221-223`). The relay
checks each call against the grants, with or without this part
(section 3.9).

## Changes up to `54a74441f` (v0.1.190)

From `fa1a92378` (2026-11-30) to `54a74441f` (2026-12-01, the tag of the
release v0.1.190), three commits change the Email app: `d265ee46c`,
`b32b52cb5` and `57e3fe35b`. One reader read their diffs, all of
`server/email/client.ts`, `host.ts`, `tools.ts`, `instructions.ts`,
`README.md` and `drafts-attachments.test.ts`, all of
`server/bot-attachment.ts` and `packages/phone-protocol/src/tool-groups.ts`,
and `server/index.ts` in ranges. It also read six other commits. Five of
them move lines that this file cites. Each line number in this section is at `54a74441f`.
The release v0.1.190 has each commit. This section describes the net
`git diff fa1a92378 54a74441f`. No change of the range is reverted. At
`54a74441f`, `server/email/host.ts` has 234 lines,
`server/email/instructions.ts` 35, `server/email/client.ts` 505,
`server/email/tools.ts` 68, `server/email/README.md` 7,
`server/bot-attachment.ts` 299 and `server/outbound-hold.ts` 118.

1. **A new tool, `EMAIL_SAVE_DRAFT`** (`d265ee46c`). The release note says:
   "**Bots can save drafts** in your Drafts folder, and attach files from
   their working folder to emails and drafts." The Email app now has two
   write tools, `EMAIL_SEND_MESSAGE` and `EMAIL_SAVE_DRAFT`
   (`packages/phone-protocol/src/email.ts:12`). A bot sees
   `mcp__email__EMAIL_SAVE_DRAFT` (`:6-7`).
   - The schema has the fields of the send, plus `mailbox` ("The drafts
     folder. Default: the one the server marks as Drafts.") and
     `replace_uid`. Only `subject` and `text` are required, so a draft can
     have no recipient (`server/email/tools.ts:37-40`).
   - The JSON budget of 900000 bytes and the check of the inline PNG images
     also apply to a draft (`server/email/tools.ts:60-63`).
   - `isEmailRead` is now "a name of the read list", not "not the send"
     (`server/email/tools.ts:50`). So a draft does not mark the
     conversation as outside work (`server/email/host.ts:194`), and the
     read-only mode refuses it as it refuses the send
     (`server/email/host.ts:171`).
   - The Drafts folder (`draftsFolder`, `server/email/client.ts:470-473`)
     is the mailbox that the bot names, else the folder that the server
     marks `\Drafts`, else a folder named `Drafts`, `INBOX.Drafts` or
     `INBOX/Drafts`. A folder "Old Drafts" is not found
     (`server/email/drafts-attachments.test.ts:34-41`). With no folder,
     the error is "This mailbox has no Drafts folder. Name one from
     EMAIL_LIST_MAILBOXES with mailbox." (`client.ts:484`). No check makes
     sure that a named folder is a drafts folder.
   - `saveDraft` (`server/email/client.ts:477-500`) does these steps:
     1. It builds the message with the shared `compose` (`:421-435`). The
        draft keeps its Bcc (`:479-480`).
     2. It opens one IMAP session, finds the folder and locks it
        (`:482-485`).
     3. With `replace_uid`, it reads the old message. A missing uid gives
        `not-found`. A message without the `\Draft` flag gives `refused`:
        "… is not a draft, so nothing was saved and it was left as it is."
        (`:487-491`).
     4. It appends the new message with the flags `\Draft` and `\Seen`
        (`:492`).
     5. With `replace_uid`, it then deletes the old message. A failed
        delete is not thrown: "The new draft is saved by now: a failed
        removal is reported, not thrown, so it is not saved again." The
        answer has `replaced` or `oldDraftKept` (`:495-497`).
   - A draft needs no outgoing server. The check "can't send" runs only for
     the send (`server/email/host.ts:191-192`), and the test counts no SMTP
     call (`drafts-attachments.test.ts:44-53`).
   - `sendMessage` checks that the turn is live at its start and just
     before SMTP (`client.ts:439`, `:449`). `saveDraft` has no such check.
     The host checks before the call and after it (`host.ts:184`, `:210`).
     So a turn that stops during the IMAP work still saves the draft, and
     the bot gets no answer.
   - A send adds the activity row "server.email.sent" to the chat. A draft
     adds no row (`host.ts:212-217`, test `drafts-attachments.test.ts:146-150`).
     The person learns of a draft only from the bot's reply or from the
     mail client.
   - The tool text for the model adds: "EMAIL_SAVE_DRAFT saves a draft in
     the Drafts folder for the person to check and send, and sends
     nothing; …" (`server/email/instructions.ts:7`).
   - Problems of section 5: "The same work done or delivered two times, or
     lost": handled for a replace. The new draft is saved first, and a
     failed delete is reported, so the bot does not save it again.
2. **File attachments on the send and on the draft** (`d265ee46c`).
   - The field `attachments` takes 1 to 10 paths: "Files to attach, by
     path, from the same places as attach_file: your working folder and
     files in this chat. At most 10, 25 MB together."
     (`server/email/tools.ts:19-20`). The limits are 10 files and 25 MiB
     of raw bytes (`client.ts:416-417`). The schema, the host
     (`host.ts:111-113`) and `compose` (`client.ts:424-426`) check them.
     The files are not in the JSON budget (`client.ts:423`).
   - The host reads the paths one at a time through an `EmailFileReader`
     (`host.ts:51-52`, `:102-117`). With no reader, the error is "Files
     can't be attached from here." (`:104`). A path that cannot be read
     stops the whole call before anything is sent or saved (`:110`, test
     `drafts-attachments.test.ts:136-144`).
   - Only the Email route gives a reader (`server/index.ts:12949`). It is
     `readBotFile` with `turnFile`, the source rule of `attach_file`
     (`server/index.ts:10930-10936`): the conversation's roots without the
     attachment store, the inbox of handed files, the files attached in
     this conversation, the Local VM workspace of the turn, and a file
     saved this turn outside the roots, never in the data folder.
   - `readBotFile` (`server/bot-attachment.ts:179-187`) uses `openBotFile`
     (`:168-177`), which `saveBotAttachment` also uses now. A path is made
     canonical before and after the open (`server/message-file.ts:443`).
     A file saved this turn outside the roots is refused in a hidden
     folder or in the app data (`server/message-file.ts:552-554`).
   - The open refuses a file over 100 MiB before it reads it
     (`packages/phone-protocol/src/upload-limits.ts:4`,
     `server/message-file.ts:400`). `readBotFile` then reads the whole file
     into memory (`bot-attachment.ts:183`). The host adds each file to the
     total after the read (`host.ts:112-113`). So one call can hold just
     under 25 MiB plus one file of up to 100 MiB before the refusal.
   - `readBotFile` does not apply the type and image size checks of
     `saveBotAttachment` (`bot-attachment.ts:195-198`). An email can carry
     any type of file from the working folder. The MIME type comes from
     the file name (`:183`).
   - The mail library gets the bytes only, never a path or a URL
     (`disableFileAccess`, `disableUrlAccess`, `client.ts:431`).
   - The 25 MiB limit counts the raw bytes. The base64 form in the message
     is larger. No check in `server/email/client.ts` reads the size limit
     of the SMTP server.
   - The release note quote is in item 1 ("and attach files from their
     working folder to emails and drafts").
   - Problems of section 5: "A secret or an access right in the wrong
     place": adds one more way for a bot's files to leave the computer. It
     reuses the source rule of `attach_file`, so there is one rule for the
     roots.
3. **The approval of a draft and of a send with files** (`d265ee46c`).
   - The Claude driver pre-allows only the four Email reads
     (`server/drivers/claude.ts:988`). So the draft asks through
     `autoVerdict`, as the send does.
   - At Full access, `autoVerdict` approves both
     (`server/auto-approve.ts:117`).
   - Below Full access, the send is an outbound tool: its name has the
     token `SEND` (`packages/phone-protocol/src/outbound.ts:125`,
     `server/auto-approve.ts:119`). The draft has the tokens `EMAIL`,
     `SAVE` and `DRAFT`. None of them is a send verb, and `DRAFT` makes it
     not outbound (`outbound.ts:14-35`, `:126`). So a saved "Always allow"
     approves a draft (`auto-approve.ts:121`). This agrees with the UI
     text "Reading and drafting don't count as sending" (section 5.5).
   - The decision row has the tool and the rule, never the arguments
     (`server/email/host.ts:187`). The activity row of a send names the
     address and the number of recipients (`host.ts:212-217`). No row
     names the attached files.
   - The Composio relay reads the files of a call and lists them on its
     card (`server/index.ts:14221-14222`, `:14225`). The Email route has no
     card of its own (`:12949`). At Full access with no send rule, the
     Composio path also sends with no card
     (`server/outbound-hold.ts:34`). So the difference is the one of
     section 3.9: "Ask every time" does not hold an Email app send. That
     send can now carry files.
   - Problems of section 5: "The approval model changed": repeats. The
     open gap of section 3.9 now also covers files.
4. **The token estimate of the Email group** (`b32b52cb5`). It changes
   from 1300 to 1900 (`packages/phone-protocol/src/tool-groups.ts:13`).
   The Access page shows it as "about {tokens} tokens a message"
   (`src/components/bot-settings/ToolGroupsCard.tsx:39`). A test keeps the
   value between 0.8 and 1.25 times the JSON bytes of `EMAIL_TOOLS`
   divided by 4 (`server/drivers/agents-tool-groups.test.ts:71-85`). The
   release note does not name it. Problems of section 5: "The size of the
   tool list of one turn": repeats. Each request of a bot with the Email
   group gets about 600 more tokens.
5. **Two texts of the reference disagree with the code.**
   `server/email/README.md:5` and the test title
   `drafts-attachments.test.ts:35` put the named mailbox last. The code
   puts it first (`client.ts:470-473`), and the test checks that
   (`:39`). The table "Documents of the reference project that the code
   contradicts" has the row. Problems of section 5: none for this
   feature.
6. **Lines that moved.** These commits change no behaviour of this
   feature. They move lines that this file cites:
   - `8c0b3a33d` and `97b8a29b3` (release note: "A bot can work in several
     room threads at once"): the "waiting on you" state of a held send is
     now set for one room thread, not for the whole bot
     (`server/outbound-hold.ts:25`, `:78`, `:87`). The read of the send
     rule in `beforeDispatch` moves from `:111` to `:110`. `:54` does not
     move.
   - `58fc2e23e` adds one line at line 20 and one at line 691 of
     `src/components/bot-settings/AccessSection.tsx`. Each citation of
     that file in sections 3.10, 5.3 and the tables is at `96ff84455`.
     At `54a74441f`, a line from 20 to 689 is 1 higher, and a line from
     690 is 2 higher. For example, the switch `:716-726` is `:718-728`,
     and `ConnectorScopesControl` `:858-920` is `:860-922`.
   - `7c2b58ca9` and `bf5351f81` add two lines to `BotPatch` in
     `src/components/bot-settings/useBotSettingsDerived.ts`. The check
     `canUseConnectedApps` (section 3.10, `:76-80`) is at `:78-82`.
   - Problems of section 5: none for this feature.

The reader checked these commits and found no change to this feature:
`57e3fe35b` (a test of the drafts no longer loads the translation packs)
and `0897f8978` (a backup test of the thread titles).

## Changes up to `b73c43d5e` (v0.1.192)

From `54a74441f` (the tag v0.1.190) to `b73c43d5e` (2026-12-01, the tag of
the release v0.1.192), four commits change this feature. Each line number
in this section is at `b73c43d5e`, unless it has another commit as a
prefix. v0.1.191 has a version commit (`49fea0d26`) but no tag.
`announcements/releases.json` at `b73c43d5e` has no entry for v0.1.191 or
v0.1.192, so this section has no release note quote. This section
describes the net `git diff 54a74441f b73c43d5e`, and it also names two
changes that the range adds and then reverses.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The relay keeps the last good `tools/list` of at most 128 backends and at most 16 pages of each backend. Past 16 pages, it keeps the first pages and not the later ones | `fed50f025`, `71e14fadd` | v0.1.192 | `server/connector-tools-list.ts:37-44`, `:92-96`; test `server/connector-tools-list.test.ts:234-259` | 3.5 (point 9), 4.3 |
| The broker `authorize` reads the Session of the installation before it lists the accounts. The net change is one comment line. Inside the range, `09cc1bf48` made the two reads run at the same time, and `b3c00671d` put the order back | `09cc1bf48`, `b3c00671d` | v0.1.192 | `cloudflare/composio-broker/src/index.ts:712-714` | 3.7 (point 2) |
| The desktop's private messages, with the managed-broker access, reach the server through one dispatcher. A message that comes before a receiver registers is kept until the start is over | `0e546223d` | v0.1.192 | `server/parent-port.ts:1-8`, `:42-68`, `:71-74`; `server/index.ts:1403`, `:1478`, `:15019` | 3.1 (point 6) |

1. **The bounds of the last good tool list** (`fed50f025`, then
   `71e14fadd` on the same day).
   - Before v0.1.192 the map of the last good lists had no limit
     (`54a74441f:server/connector-tools-list.ts:37`).
   - Now `MAX_TOOL_LIST_BACKENDS` is 128 and `MAX_TOOL_LIST_PAGES` is 16
     (`server/connector-tools-list.ts:37-38`).
   - `rememberToolsList` deletes the backend, then sets it again. So a
     backend that answers moves to the newest end. When the map holds 128
     backends, the oldest one goes (`:40-44`).
   - A page that the map does not hold yet is kept only while the backend
     has fewer than 16 pages. A page that the map holds already is
     replaced (`:95`). The comment gives the reason: "a walk starts at the
     first page, so the head is what a fallback serves" (`:94`).
   - `fed50f025` first removed the oldest page when a 17th page came. The
     oldest page is the first page, from which each walk starts.
     `71e14fadd` reversed that 45 minutes later: "past the 16-page cap a
     later page is not kept, instead of evicting the first page a fallback
     walk starts from". No release has the first form.
   - The new tests make 131 backends. Then the first backend gets the 503
     of its outage, and the newest backend gets its kept list. A list of
     21 pages keeps the first page and the pages up to cursor `c15`, and
     cursor `c16` gets the 503 (`server/connector-tools-list.test.ts:234-259`).
   - The caller did not change (`server/composio.ts:298`).
   - The effect for a bot: in an outage, the relay answers the kept pages.
     A page that it does not keep gets the 5xx. Then the bridge answers
     that page with the four meta tools, by its outage rule
     (`server/connector-proxy.ts:284-306`). A backend that the map dropped
     has no fallback, so its first page gets the same outage answer.
   - Problems of section 5: "Memory and the number of processes": the
     cache now has a limit. "A feature added, then removed or reversed":
     the page rule changed two times on one day.
2. **The order of the reads in the broker `authorize`** (`09cc1bf48`,
   then `b3c00671d`). This is a security fix of a fault that the range
   adds and removes. No tag has the fault.
   - At `54a74441f` the order was correct. `authorize` waited for
     `heldSession` (`54a74441f:cloudflare/composio-broker/src/index.ts:710`),
     then listed the accounts of `actingUser(installation)` (`:713`).
   - `09cc1bf48` ("broker hot paths") put the two reads in one
     `Promise.all` (`09cc1bf48:cloudflare/composio-broker/src/index.ts:712-715`).
     The call `actingUser(installation)` then ran before `heldSession`
     could read the row again.
   - `b3c00671d` put the order back, with the comment "The session first:
     it can move the installation to another user, and the listing must be
     that user's." (`cloudflare/composio-broker/src/index.ts:712-714`).
   - The reason: `heldSession` (`:354-362`) calls `verifySession`
     (`:397-427`). The stored row can have another acting user than the
     row that this request read. Then `verifySession` reads the row again
     and copies it into the same object (`Object.assign`, `:404-406`,
     `:417-419`). The acting user is `shared_user_id ?? composio_user_id`
     (`cloudflare/composio-broker/src/common.ts:14-16`). Only the adopt
     route writes `shared_user_id`, and it also clears `session_id`
     (`cloudflare/composio-broker/src/sharing.ts:85`).
   - So the fault needed an adopt on the same installation while an
     `authorize` ran. Then the plan used the accounts of the former user
     of the installation, and the link used the Session of the adopted
     user. The checks of a label and of the cap of 10 read the wrong
     accounts (`planAccountLink`, `:716-722`). `plan.replace` could delete
     accounts of the former user that are not active and that have the
     same label, with `revoke_on_delete=true` (`:724-727`). Adopt refuses
     when the former user has an active account
     (`cloudflare/composio-broker/src/sharing.ts:80-83`).
   - Both users belong to installations of one person, because adopt needs
     a code that the person's other installation makes
     (`cloudflare/composio-broker/src/sharing.ts:39-54`, `:62-70`). The
     answer of `authorize` has no list of accounts. So nobody could see
     the accounts of another user.
   - The window: the pull request of `09cc1bf48` came into `main` at
     20:42 (+0530) on 2026-12-01, and the fix at 22:20. CI deploys the
     broker after each push to `main`
     (`cloudflare/composio-broker/README.md:18-23`). So the hosted broker
     may have run the wrong order for about 1.5 hours. `git tag
     --contains 09cc1bf48` gives only v0.1.192, which has the fix.
   - The other reads of accounts already wait for the Session first
     (`connectedServices` `:666-670`, `connectionStatus` `:679-684`,
     `disconnectAccount` `:766-767`). The local server in the project-key
     mode lists the accounts of the user of its Session
     (`server/composio.ts:857-860`). `b3c00671d` adds no test.
   - Problems of section 5: "A secret or an access right in the wrong
     place": a change for speed broke the rule of v0.1.131 ("Bind MCP
     sessions to the current acting user") for a short time. "A feature
     added, then removed or reversed": the same day. No release note names
     it.
3. **The desktop's private port** (`0e546223d`). The server now listens on
   the port of the desktop in one place (`server/parent-port.ts:1-8`).
   Each receiver gets every message in the order of arrival, also the
   messages that came before it registered (`:42-68`). The server ends
   that backlog when it starts to listen (`server/index.ts:15019`). The
   receiver of the server reads the managed-broker access message as
   before (`server/index.ts:1478`). The commit message and the comment of
   the file name a lost owner capability, not the broker access
   (`server/parent-port.ts:3-5`). The research of the desktop shell
   has the details.
4. **Lines that moved.** Each citation in sections 2 to 9 is at the commit
   that the top of this file gives for it. At `b73c43d5e`, these
   citations are at these lines:

   | File | Cited at | Old | At `b73c43d5e` |
   |---|---|---|---|
   | `server/connector-tools-list.ts` | `96ff84455` | `:1-97`, `:37` | `:1-105`, `:39` |
   | `cloudflare/composio-broker/src/index.ts` | `96ff84455` | `:712-713`, `:715-721`, `:712-722` | `:711-714`, `:716-722`, `:711-723` (`:107-110`, `:297`, `:312-322` did not move) |
   | `server/index.ts` | `54a74441f` | `:12949`, `:10930-10936`, `:14221-14222`, `:14225` | `:12945`, `:10926-10932`, `:14217-14218`, `:14221` |
   | `server/index.ts` | `96ff84455` | the relay `:14144-14314` | `:14108-14278`. Each relay line is 36 lower, for example `:14146-14150` is `:14110-14114` and `:14313` is `:14277` |
   | `server/index.ts` | `96ff84455` | the card routes `:14773-14832`, the Apps routes `:14738-14762` | `:14662-14721`, `:14627-14651` (111 lower) |
   | `server/index.ts` | `96ff84455` | the token `:1574-1602`, `:1649-1665`, `:1667-1670` | `:1575-1603`, `:1650-1666`, `:1668-1671` |
   | `server/index.ts` | `96ff84455` | `:1477`, `:1897-1898`, `:7786-7788`, `:8249`, `:9661-9674`, `:11344-11354`, `:11584-11587`, `:12044`, `:12750-12757` | `:1478`, `:1898-1899`, `:7769-7771`, `:8229`, `:9633-9646`, `:11312-11322`, `:11546-11549`, `:12006`, `:12713-12720` |
   | `server/index.ts` | `fa1a92378` | `:2929`, `:8239`, `:9664`, `:10004-10030`, `:10012` | `:2927`, `:8229`, `:9654`, `:9994-10020`, `:10002` |
   | `server/config.ts` | `238f2c67e` | `:40`, `:345` | `:44`, `:327` |
   | `server/config.ts` | `96ff84455` | `:344-345`, `:715`, `:734-735`, `:883-885`, `:989-990` | `:326-327`, `:679`, `:698-699`, `:846-848`, `:953-954` |
   | `server/routes/config.ts` | `96ff84455` | `:405-416`, `:409`, `:574-595` | `:435-446`, `:439`, `:608-629` |
   | `server/request-auth.ts` | `96ff84455` | `:312-313`, `:412-415`, `:533-540`, `:580-585` | `:319-320`, `:427-430`, `:553-560`, `:600-605` |

   Most of these lines moved before `54a74441f`. In this range,
   `server/index.ts` is 4 lines shorter after its line 1402
   (`0e546223d`). `server/request-auth.ts` gets one line at 523
   (`66687f49f`). `server/routes/config.ts` gets two lines at 677
   (`801c1ff7f`). No connector code of these files changed.

The reader checked the other changes of `server/index.ts`, `server/config.ts`,
`server/routes/config.ts` and `server/request-auth.ts` in this range, and
found no change to this feature. `09cc1bf48` also changes the app events of
the broker (`cloudflare/composio-broker/src/app-events.ts`, `triggers.ts`),
`server/app-docs.ts` and `server/routes/jobs.ts`. These changes keep the
same answers, and other research files have them. Its UI part was not read.

## Changes up to `eb9059671` (v0.1.193)

From `b73c43d5e` (the tag v0.1.192) to `eb9059671` (2026-12-03, the
release merge #8451 and the tag v0.1.193), one commit changes this
feature, and one commit changes a rule that it cites. Each line number in
this section is at `eb9059671`, unless it has another commit as a prefix.
`git tag --contains` gives v0.1.193 for each commit. The reader read the
whole backend diff of `1df9e98ef`. Of `composio-users.test.ts` (453
lines), the reader read only the test names.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| With a project key, the server can use the apps that another Composio user of the person's project already holds. A key save picks that user when the rules allow. A new route lists the users and switches between them | `1df9e98ef` | v0.1.193 | `server/composio-users.ts:98-107`, `:136-154`, `:194-209`; `server/routes/composio-users.ts:1-57`; `server/routes/config.ts:447-458` | 3.1 (point 4), 3.2 (points 2 and 4), 4.5 |
| A personal Composio key (`uak_`) is refused with a text that points to Composio Connect (changed in v0.1.198: accepted) | `1df9e98ef` | v0.1.193 | `server/composio-users.ts:20-27`; `server/routes/config.ts:450-451` | 3.1 (point 4) |
| "Remove" for an account of a user that the app did not make deletes nothing in Composio. The server leaves the account out of this computer's Session and inventory (changed in v0.1.198: under a personal key, Remove deletes in Composio) | `1df9e98ef` | v0.1.193 | `server/composio.ts:776-850`; `server/composio-user-choice.ts:75-119` | 3.3 (point 1), 3.7 (point 12), 4.2 |
| A Session for such a user has `enable_connection_removal: false` (changed in v0.1.201: false for each user, the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", point 1). Reuse of a Session needs the same account limits | `1df9e98ef` | v0.1.193 | `server/composio-session.ts:132-135`, `:142`, `:147`, `:217`, `:307` | 3.2 (points 1 and 2) |
| A bot that a Chief makes copies the Chief's app grants when the two audiences are the same set of people. On a Team Cloud, a department's people count in the audience | `81bd2fee9` | v0.1.193 | `server/inherited-apps.ts:24-27`; `server/department-access.ts:108-116`; `server/bot-visibility.ts:122-129` | 3.10 (point 6) |

1. **The Composio users of the person's project** (`1df9e98ef`, "Composio:
   use apps already connected in own Composio project", #8313).
   - A user of the app has the prefix `<product>_` or `omb_member_`. Each
     other user is "foreign" (`server/composio-user-choice.ts:10`,
     `:14-16`). A foreign user is one that the person made in Composio's own
     tools.
   - `discoverUsers` reads up to 10 pages of 50 connected accounts of the
     whole project (`server/composio-users.ts:30`, `:63-89`). It groups the
     `ACTIVE` accounts by `user_id`. It skips the `omb_member_` users
     (`:72`). It counts the accounts that name no user (`:71`). A user id
     must be 1 to 200 printable characters with no comma (`:56`). The list
     puts `default` first, then the user with the most apps (`:58-61`).
   - `decideUser` (`:98-107`) gives one of three results:
     1. Keep the current user while it holds apps, or when no user holds
        apps.
     2. Ask the person when the listing stopped at the page limit, or when
        some accounts name no user.
     3. Adopt the one `<product>_` user. Else adopt the only user. Else
        ask.
   - **A key save** (`server/routes/config.ts:447-458`):
     1. A `uak_` key gives 400 with `code: "composio_personal_key"`
        (changed in v0.1.198: accepted)
        (`:450-451`). The text: "This is a personal Composio key.
        Connected apps here need a project key (it starts with ak_) from
        your Composio project's settings. To use the apps you connected in
        Composio's own app, sign in with Composio Connect under Apps
        instead." (`server/composio-users.ts:25-26`).
     2. A shared server runs no discovery (`server/routes/config.ts:452-453`).
     3. Else `userForSavedKey` runs (`server/composio-users.ts:136-154`).
        For an adopt, it remembers the earlier user and runs
        `alignAuthConfigs` (`:151-152`).
     4. `reuseEarlierUser` is now `!sharedMembership() &&
        !chosen.discovered` (`server/routes/config.ts:454`). So the reuse of
        section 3.2 point 4 runs only when discovery did not run.
   - `alignAuthConfigs` (`server/composio-users.ts:111-132`) writes to the
     person's Composio project. For each app of the chosen user that uses
     the person's own auth config, it saves that config as the pick and
     turns Tool Router on for it. A failure only logs. `userForSavedKey`
     does not use the list of failed apps (`:152`). `switchUser` gives that
     list to the client as `unaligned` (`:203`, `:208`).
   - These writes come before `prepareProjectSession`. When that call then
     fails, the route answers 400, and the auth-config writes and the
     remembered user stay (`server/routes/config.ts:453-457`, derived).
   - `switchUser` (`server/composio-users.ts:194-209`) accepts only a user
     that the listing shows with apps, or the user that this computer used
     before. It refuses an `omb_member_` user (`:200-201`). It makes a new
     Session, then saves `userId` and `sessionId` (`:204-207`). Nothing in
     Composio is deleted.
   - **Routes.** `GET` and `POST /api/connectors/composio-users`
     (`server/routes/composio-users.ts:1-57`). A shared server gets 403:
     "On a computer several people share, each person's connected apps stay
     their own." A mode other than self-hosted gets `{available: false}`.
     An id that is not valid gets 400. The answer has only ids, app slugs
     and counts (`:21-32`). The routes are mounted at `server/index.ts:12005`.
     No rule of `CLIENT_ALLOW` names them, and the rule is "Default deny: a
     new route is admin-only until listed here"
     (`server/request-auth.ts:322`). A switch calls
     `routineHolds?.connections("added")`, which exists only on a Cloud
     home (`server/index.ts:2770`).
   - **The effect for a bot** (derived, not run): after an adopt, the
     Session lists all the apps of the chosen user. A bot with apps on and
     no `connectorTools` gets every tool of those apps. An absent
     `connectorTools` "would mean every tool once connected apps are turned
     on" (`server/inherited-apps.ts:30`).
2. **"Stop using here" for a foreign user** (`1df9e98ef`).
   - The file `<data>/composio-users.json` holds `{version: 1, projects:
     {<project fingerprint>: {previous?, excluded: {<user>: {<toolkit>:
     {accounts, keep}}}, sessions: {<session id>: <signature>}}}}`
     (`server/composio-user-choice.ts:23-33`). Mode `0600`, folder `0700`,
     write through a temporary file and a rename (`:47-52`). The project
     fingerprint is the SHA-256 form of `projectFingerprint`
     (`server/composio-project.ts:150`).
   - `read()` gives `{}` for any error, also for a file that it cannot
     parse (`server/composio-user-choice.ts:36-45`). The next write writes
     the whole file from that value (`:47-52`). So one bad read loses the
     exclusions and the earlier user of every project. The excluded
     accounts then come back into the Session and the inventory (derived).
   - `removeService` and `removeAccount` send a foreign user to `stopUsing`
     (`server/composio.ts:795`, `:847`). `stopUsing` (`:804-822`) deletes
     and revokes nothing. It writes an exclusion and makes a new Session.
     When Composio refuses the Session, it removes the exclusion again and
     throws "Composio would not leave … out of this computer's Session".
     It answers `{removed, kept: true}`.
   - `sessionLimits` (`server/composio-user-choice.ts:102-114`) builds the
     Session limits from the exclusions. An app with no kept account goes
     to `toolkits.disable`. An app with kept accounts goes to
     `connected_accounts`, which pins those accounts. The comment cites the
     Composio API v3.1 documents of November 2026 (`:94-96`). The file
     keeps the limits signature of at most 32 Sessions (`:121-129`).
   - `createProjectSession` sends the limits and
     `enable_connection_removal: !foreignUser(userId)`
     (`server/composio-session.ts:142`, `:147`). It saves the signature
     (`:173`). `prepareProjectSession` and `ensureProjectSession` reuse a
     Session only when `limitsReady` is true (`:132-135`, `:217`, `:307`).
     So a bot cannot remove an account of a foreign user through
     `COMPOSIO_MANAGE_CONNECTIONS` (changed in v0.1.201: a new Session
     has `false` for each user, but an old Session is still reused. See the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)",
     point 1).
   - `withoutExcluded` hides excluded accounts in the inventory and in the
     status (`server/composio.ts:219-226`, `:466`, `:748`).
   - `authorizeService`: for a foreign chosen user, a new sign-in first
     takes the app out of the exclusions (`server/composio.ts:894-895`).
     When the plan replaces a dead account of a foreign user, the server
     does not delete it. The new account gets the label with a suffix of 5
     characters (`:905-906`). The app's own users keep the delete with
     revoke (`:907`). The order list, plan, link of P1243 did not change
     (`:896-917`).
   - Test names of `server/composio-users.test.ts` confirm the adopt, the
     ask, the switch back, stop using, the pin of the other accounts, no
     removal by a bot, the undo after a refused Session, the page limit, no
     key to the client, the shared-server refusal and the text of the
     personal key. The tests were not run.
   - Problems of section 5:
     - "A file written over after a failed read" (v0.1.103, v0.1.107,
       v0.1.151, v0.1.190): repeated for `composio-users.json`.
     - "A secret or an access right in the wrong place": fixed in part. A
       bot can no longer delete or revoke an account that the person made
       outside the app. But a key save can now give the bots the apps of a
       foreign user with no question (point 1, derived).
   - Section 6 of `changelog.md`: this is a third path to the person's
     Composio apps, next to the project key with users of the app and
     Composio Connect (v0.1.190). The refusal text of the personal key
     sends the person to Composio Connect.
3. **The audience of a bot that a Chief makes** (`81bd2fee9`). The check
   was the JSON text of `visibility` (`b73c43d5e:server/inherited-apps.ts:16`).
   Now it is `sameAudience(audienceOf(creator), audienceOf(created))`
   (`server/inherited-apps.ts:24-27`). `audienceOf` adds the people of the
   bot's department on a Team Cloud (`server/department-access.ts:108-116`).
   `sameAudience` compares the people as a set, so the order does not
   matter (`server/bot-visibility.ts:122-129`). The copy happens once, when
   the bot is made. A later change of the department list does not change
   the copied grants (derived). Problems of section 5: none.
4. **Other commits that the reader checked.** They change no file of this
   feature's sections:
   - `fae1b3d89` (Train Y2): the broker offers a poll event type also when
     its app needs a webhook endpoint, and gives a reason for each type
     that it leaves out (`cloudflare/composio-broker/src/triggers.ts`).
     [`automations.md`](automations.md) owns the app events. The same
     commit keeps the entry tools `COMPOSIO_SEARCH_TOOLS`,
     `COMPOSIO_MULTI_EXECUTE_TOOL` and `COMPOSIO_MANAGE_CONNECTIONS` when a
     tool budget cuts the list (#7579, #7717). No reader of this group read
     that part.
   - `564862dfa` and `c2bd439ca`: a paired phone may change the profile
     photo (`server/routes/config.ts:130-137`, `:161-162`). No connector
     setting changed.
5. **Corrections of older lines.** Sections 3.1 (point 4), 3.2 (points 2
   and 4), 3.3 (point 1), 3.7 (point 12), 3.10 (point 6), 4.2 and 4.5 get a
   note "(changed in v0.1.193)" or a new row. Section 8 gets points 22 and
   23, and the problem table gets the new file. The top of this file said
   "four commits" but listed five. It now says six.
6. **Lines that moved.** Each citation in sections 2 to 9 is at the commit
   that the top of this file gives for it. At `eb9059671`:

   | File | Cited at | Old | At `eb9059671` |
   |---|---|---|---|
   | `server/composio.ts` | `96ff84455` | a line from 23 to 215 | 1 higher |
   | `server/composio.ts` | `96ff84455` | a line from 216 to 453 | 12 higher, for example `:247` is `:259`, `:286-295` is `:298-307`, `:445-457` is `:457-470` |
   | `server/composio.ts` | `96ff84455` | a line from 456 to 517, from 518 to 620, from 622 to 729 | 13, 15 and 18 higher, for example `:483-513` is `:496-526`, `:603` is `:618`, `:700-704` is `:718-722` |
   | `server/composio.ts` | `96ff84455` | `:767-779`, `:783-808`, `:834-889`, `:861`, `:918-937` | `:785-799`, `:824-850`, `:876-935`, `:907`, `:964-983` |
   | `server/composio.ts` | `b73c43d5e` | `:298`, `:857-860`, `:857-876`, `:880-885` | `:310`, `:896-899`, `:896-917`, `:921-926` |
   | `server/composio-session.ts` | `96ff84455` | a line from 21 to 50, from 51 to 127, from 161 to 326 | 1, 3 and 13 higher, for example `:53-56` is `:56-59`, `:195-197` is `:208-210`, `:240` is `:253`, `:284-303` is `:297-316` |
   | `server/composio-session.ts` | `96ff84455` | `:128-157` (create) | `:137-169` |
   | `server/composio-project.ts` | `96ff84455` | a line from 294 | 1 higher, for example `:302-340` is `:303-341`, `:342-347` is `:343-348` |
   | `server/inherited-apps.ts` | `96ff84455` | `:15-31` | `:17-33` |
   | `server/index.ts` | `b73c43d5e` | `:1403`, `:1478`, `:1575-1603`, `:1650-1666`, `:1668-1671`, `:1898-1899`, `:2927` | `:1404`, `:1479`, `:1576-1604`, `:1651-1667`, `:1669-1672`, `:1899-1900`, `:2928` |
   | `server/index.ts` | `b73c43d5e` | `:9633-9646`, `:9654`, `:9994-10020`, `:10002`, `:10926-10932`, `:11312-11322`, `:11546-11549` | `:9630-9643`, `:9651`, `:9991-10017`, `:9999`, `:10925-10931`, `:11311-11321`, `:11545-11548` |
   | `server/index.ts` | `b73c43d5e` | `:12006`, `:12713-12720`, `:12945`, the relay `:14108-14278`, `:14217-14221`, the Apps routes `:14627-14651`, the card routes `:14662-14721`, `:15019` | `:12005`, `:12712-12719`, `:12944`, `:14107-14277` (1 lower), `:14216-14220`, `:14626-14650`, `:14661-14720`, `:15018` |
   | `server/routes/config.ts` | `b73c43d5e` | `:435-446`, `:439`, `:608-629` | `:446-461`, `:454`, `:623-644` |
   | `server/request-auth.ts` | `b73c43d5e` | `:319-320`, `:427-430`, `:553-560`, `:600-605` | `:322-323`, `:432-435`, `:564-571`, `:611-616` |

   The column "At `b73c43d5e`" of the table of the section before is the
   column "Old" here. `server/index.ts:7769-7771` and `:8229`, and
   `server/config.ts` at `b73c43d5e`, do not move.

## Changes up to `26a102f16` (v0.1.195)

From `eb9059671` (the tag v0.1.193) to `26a102f16` (2026-12-05, the tag
v0.1.195), four commits change this feature. Each line number in this
section is at `26a102f16`, unless it has another commit as a prefix.
`git tag --contains` gives v0.1.194 for `cb9919184` and v0.1.195 for the
other three. The reader read the whole backend diff of each commit. Of the
tests, the reader read only the names. The tests were not run.
`server/composio.ts`, `server/composio-session.ts`,
`server/composio-project.ts`, `server/composio-user-choice.ts`,
`server/composio-users.ts` and `server/inherited-apps.ts` do not change in
this range.

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| On a Team Cloud, an app that the team does not hold, and whose scope nobody recorded, becomes `person` when a card asks for it in a turn for a person | `5f6c54751` | v0.1.195 | `server/host/team-connections-host.ts:406-415`; `server/index.ts:11437` | 3.12 (point 2) |
| On a Team Cloud, Settings → Apps connects an admin's own app, unless an admin chose the team or the team already holds the app. The status, Connect and Disconnect routes then act on that person's own installation | `5f6c54751` | v0.1.195 | `server/routes/settings-own-apps.ts:1-62`; `server/host/team-connections-host.ts:289-298`; `server/index.ts:14648`, `:14653`, `:14656`, `:14658` | 3.12 (point 2), 3.13, 4.5 |
| The scopes file records an admin's choice of `team`. A removed MCP server is forgotten, so it is new when it comes back | `5f6c54751` | v0.1.195 | `server/team-connections.ts:42-46`, `:85-119` | 3.12 (point 2), 4.2 |
| Role tiers from the admin portal hold a member to the apps of the tier: at a card, at the member's own Connect and at each relay call | `5e49a49dc` | v0.1.195 | `server/team-tiers.ts:1-35`; `server/cloud-team-policy.ts:50-60`; `server/host/team-connections-host.ts:176-187`, `:369-378`, `:419-422` | 3.12 (point 2), 3.13 |
| A tier also limits the engines and models of a turn, and holds the routines that a member wrote | `b3ffebb60` | v0.1.195 | `server/team-tiers.ts:37-49`; `server/host/team-connections-host.ts:179`, `:279-283`; `server/index.ts:7493-7494` | 3.12 (point 2) |
| The Email app gets a tool that moves messages to another folder, or to the trash, junk or archive folder | `cb9919184` | v0.1.194 | `server/email/tools.ts:41-44`, `:68-71`; `server/email/client.ts:384-420`; `server/email/host.ts:140-146` | 3.8 (point 5), 3.9 |

1. **A new connection is each person's own** (`5f6c54751`, "Team Cloud: a
   new connection is each person's own, Settings → Apps included",
   #8601). The release note says: "On a Team Cloud, an app or MCP server
   nobody has connected for the team yet becomes the person's own the
   first time it's connected."
   - **The scopes file.** `team-connection-scopes.json` gets a third key,
     `team: {apps, mcp}`, for the apps and servers that an admin chose to
     be the team's (`server/team-connections.ts:42-46`). An older file
     reads as before, with an empty `team` key.
     1. `recorded(kind, id)` is true for a `person` entry and for an
        admin's `team` choice (`:85-87`).
     2. `claimNew(kind, id)` writes `person` only when nothing is
        recorded. A failed write only logs and gives false (`:93-102`).
     3. `forget(kind, id)` removes both marks (`:104-106`).
     4. Each write goes through `writeFileAtomic` with mode `0600`
        (`:107-119`).
   - **A card for an app.** `cardRefusal`
     (`server/host/team-connections-host.ts:406-415`) runs before
     `connectRefusal`. The server awaits it before it makes a connection
     card (`server/index.ts:11437`). It does these steps:
     1. It runs only on a team, only when a person can connect an app of
        their own (`ownAppsPossible`, `:108`), and only for a turn that
        acts for a person (`:407`).
     2. It takes the asked apps whose scope nobody recorded (`:408`).
     3. It reads the apps that the team's installation holds and the
        catalog (`:409-412`). When either read fails, it changes nothing.
     4. Each app that the catalog lists and the team does not hold becomes
        `person` (`:413`). The bot then gets the plain line "Connect your
        X here" instead of a team card. The comment says: "the names come
        from a bot, so only an app the catalog lists is ever recorded"
        (`:405`).
   - **MCP servers.** `personalServer` is a remote server with no
     `runsOn` that sends no credential of the team (`:111-112`).
     - A server added with an OAuth config, or with exactly one header,
       becomes `person` (`serverAdded`, `:517-519`). The add routes call
       it (`server/host/mcp-config.ts:153`, `:176`).
     - Any other personal server becomes `person` when a test first finds
       that it needs a sign-in. `McpOAuthManager` calls the listener only
       when it held nothing for that server (`server/mcp-oauth.ts:314`,
       `:329`; `server/host/team-connections-host.ts:118-121`).
     - At start, on a team, the servers that exist stay the team's
       (`keepExistingServers`, `:116-117`;
       `server/team-connections.ts:65-76`). This runs once: after it, the
       file has a `team` key.
     - A removed server is forgotten (`server/host/team-connections-host.ts:522-525`).
       Before, a removed `person` server became `team` again.
   - **Settings → Apps** (`server/routes/settings-own-apps.ts`, new, 62
     lines). The comment says: "An app the team hasn't connected is the
     admin's own, like any member's, unless an admin chose the team for
     it" (`:1-3`). The `/api/connectors*` routes need the admin scope
     (section 3.13), so this path is for owners and admins.
     1. `authorize` (`:25-31`) asks `settingsScope`
        (`server/host/team-connections-host.ts:289-298`). The answer is
        `team` (a recorded `team` choice, an app the team holds, or no
        team), `person` (it claims the app), or null when the team's apps
        cannot be read. Null gives 503: "Couldn't read which apps the team
        has connected. Try again in a minute."
        (`server/routes/settings-own-apps.ts:29`). The comment says that
        "either guess would hand one person's account to everyone or hide
        the team's" (`server/host/team-connections-host.ts:286-288`).
     2. For `person`, `connectOwnApp` starts the person's own sign-in
        (`server/routes/team-connections.ts:51-66`). The member page
        shares this function (`:142`).
     3. `status` (`server/routes/settings-own-apps.ts:36-48`) puts the
        person's own state in place of the team's for each `person` app,
        with `own: true`, and adds `ownApps: true`. The listing route uses
        it too (`server/routes/connectors-listing.ts:50`).
     4. `remove` (`server/routes/settings-own-apps.ts:51-60`) removes the
        person's own connection of a `person` app. It removes the whole
        app, also when the route names one account
        (`server/index.ts:14656`, `:14658`, derived).
   - **The scopes route** takes the canonical slug of an app
     (`server/routes/team-connections.ts:83`). It writes when the scope
     differs or is not recorded. It logs an admin action only when the
     scope differs (`:93`).
   - **The posting service** on a team becomes `team` when it is first
     added and nothing is recorded (`server/postiz/service.ts:82`).
     [`hosted-app-connections.md`](hosted-app-connections.md) has it.
   - **A damaged scopes file** (derived from the code, not run).
     1. The constructor gives empty data for any read or parse error, and
        `listsTeamChoices` stays false (`server/team-connections.ts:54-62`).
     2. At start on a team, `keepExistingServers` sees no `team` key and
        saves the whole file at once (`:65-76`).
     3. So each `person` app and server becomes the team's. The servers
        that exist get a `team` choice, and `claimNew` never makes them
        `person` again (`:94`).
     Before this commit, only an admin's change wrote the file. Now each
     start of a Team Cloud can write it.
   - Problems of section 5:
     - "A secret or an access right in the wrong place": fixed in part.
       The first admin's Connect no longer gives every bot that admin's
       account.
     - "A file written over after a failed read" (v0.1.103, v0.1.107,
       v0.1.151, v0.1.190, v0.1.193): repeated for
       `team-connection-scopes.json`.
   - Section 6 of `changelog.md`: the default scope changes. Before, `team`
     was the default. Now an app or server that nobody connected becomes
     `person` at its first connection.
2. **Role tiers hold a member to their apps** (`5e49a49dc`, "Team Cloud:
   role tiers from the admin portal hold a member to their tier's apps").
   - **The data.** The admin portal sends `limits.tiers`:
     `{list: [{id, name, apps}], people: {email: tierId}, default?}`
     (`server/cloud-team-policy.ts:50-57`, `:73`). The limits are 20
     tiers, 200 apps for each tier and 5,000 people. A Cloud names
     `"tiers"` in `TEAM_POLICY_SUPPORTS`, so the portal sends tiers only to
     a Cloud that enforces them (`:60`).
   - **Where it comes from.** The policy client applies the rules through
     `options.tiers` (`:198`) into `setTeamTiers` (`:341`). The last good
     document is kept in `<data>/team-policy.json` (`:31`, `:206`) and is
     applied again at start (`:309-310`). A kept copy that cannot be read
     gives no rules until the portal answers (`:211-221`). A stop clears
     the tiers (`:357`). The tiers are in memory only, keyed by the person
     key of each email (`server/team-tiers.ts:14-22`).
   - **Which tier a member has** (`teamTierFor`, `:25-30`):
     1. No tier for a turn that acts for nobody, and none for an owner or
        an admin. The role comes from the roster
        (`server/host/team-connections-host.ts:174-175`).
     2. Else the tier that names the person, else the default tier.
     3. A tier id that the list does not define gives `NO_APPS`: no app
        (`server/team-tiers.ts:12`, `:29`).
   - **Where a refusal comes** (all text has the team name in place of
     `<team>`):
     1. A relay call: `callRefusal` (`server/host/team-connections-host.ts:369-378`),
        called from the relay (`server/index.ts:14199`). A tier with an app
        list refuses `COMPOSIO_PROXY_EXECUTE` with "Your role at <team>
        allows only some apps, so bots can't run code against them.
        Nothing was run. Ask an admin if you need it." (`:374`). Any other
        call to an app outside the tier gets "<App> isn't available to
        your role at <team>. Ask an admin if you need it. Nothing was run."
        (`:187`, `:376`).
     2. A connection card: `connectRefusal` gives the same line before
        its other checks (`:419-422`).
     3. The member's own Connect: `connectOwnApp` answers 403 with the
        line and `code: "managed_policy"`
        (`server/routes/team-connections.ts:52-53`). The tier refusal has
        no code of its own.
     4. The member's own app list shows only the apps of the tier (`:109`).
3. **Role tiers limit engines and models** (`b3ffebb60`, "Team Cloud: role
   tiers also limit AI engines and models, and hold a member's routines").
   - A tier can have `engines` (driver kinds) and `models`
     (`server/cloud-team-policy.ts:53-54`; `server/team-tiers.ts:9`).
     `tierAllowsModel` (`:44-49`) refuses an engine that the list leaves
     out. A model entry allows that model and each name that starts with
     the entry and one of `-`, `/`, `:` or `.` (`:38-41`). With a model
     list, a turn with no model is refused (`:48`).
   - **Whose tier.** `tierPerson` takes the named person, else the person
     that the turn acts for, else the person whose conversation it is
     (`server/host/team-connections-host.ts:179`). That person is a
     member of the audience, else the writer of the routine run
     (`server/index.ts:828-833`, wired at `:1374`). So the app tiers now
     hold a routine that a member wrote.
   - **The refusal at turn start.** `beginTurn` throws status 409 with
     `code: "managed_policy"` (`server/index.ts:7493-7494`). The text:
     "<engine name> (<model>) isn't available to your role at <team>. Ask
     an admin, or choose another model for this bot."
     (`server/host/team-connections-host.ts:279-283`). The team document
     names two gaps: "a group chat's turn and a turn that carries several
     people's words aren't held to a model tier at its start"
     (`docs/team-cloud.md` at `26a102f16`).
   - The release note of v0.1.195 says: "Team Clouds are ready for role
     tiers ... Once tiers can be set in the team's admin portal". So the
     portal may not send tiers yet.
4. **The Email app moves messages** (`cb9919184`, "feat(email): let a bot
   move messages between folders").
   - **The tool** `EMAIL_MOVE_MESSAGES`
     (`packages/phone-protocol/src/email.ts:12`). Its arguments
     (`server/email/tools.ts:41-44`):
     - `uids`: 1 to 50 unique integers, required;
     - `to`: a folder path from `EMAIL_LIST_MAILBOXES`, 1 to 200
       characters;
     - `role`: `trash`, `junk` or `archive`;
     - `account` and `mailbox` (default `INBOX`), as for the other tools.
     The call needs exactly one of `to` or `role` (`:68-71`, and again
     `server/email/client.ts:395`). Its annotations are `readOnlyHint:
     false`, `destructiveHint: true`, `openWorldHint: true`.
   - **The move** (`moveMessages`, `server/email/client.ts:394-420`):
     1. It lists the folders. A `role` picks the folder with that RFC 6154
        SPECIAL-USE flag (`:37-39`, `:398-401`). A `to` must be a listed
        path (`:403`).
     2. It refuses a server that has neither MOVE (RFC 6851) nor UIDPLUS
        (RFC 4315), and that is not an IMAP4rev2 session (`:384-387`,
        `:404-406`). The comment says that the fallback of ImapFlow 2.10
        "would end with a plain EXPUNGE that removes every message flagged
        \Deleted in the mailbox, not only the ones moved" (`:391-393`).
     3. It moves only the uids that the mailbox has, and answers `{to,
        moved, not_found}` (`:408-419`).
   - **Which providers.** Only the built-in IMAP mailbox. Any IMAP server
     with MOVE, UIDPLUS or IMAP4rev2 works. A Composio mail app has no
     such tool.
   - **The host** (`server/email/host.ts:140-146`). When a message moved,
     the conversation gets an activity row "Moved {count} message(s) in
     {address} to {mailbox}" (`server.email.moved`, `:144`, `:220-226`;
     the English text is in `src/locales/en.json:11183`). The grant check
     and the decision row are the same as for each Email tool
     (`:192-195`). A read-only grant refuses a move, because a move is not
     a read action (`packages/phone-protocol/src/connector-scopes.ts:105`,
     derived). The read-only path of the person's other place refuses it
     too (`server/email/host.ts:178`). `isEmailRead` is the list of the
     four reads, as since v0.1.190 (`server/email/tools.ts:54`). So a move
     does not mark the conversation as outside work
     (`server/email/host.ts:201`).
   - **The confirmation.** The tool has no card of its own. The release
     note says: "after asking you, as they do before sending". The code:
     1. The Claude driver allows only the four reads with no ask. "A send
        or move asks as any tool of a person's own server does"
        (`server/drivers/claude.ts:777`).
     2. `isOutboundTool` is false for `mcp__email__EMAIL_MOVE_MESSAGES`.
        Its words are `EMAIL`, `MOVE`, `MESSAGES`, and no word is a send
        verb (`packages/phone-protocol/src/outbound.ts:116-128`).
     3. So `autoVerdict` approves a move at Full access with no ask
        (`server/auto-approve.ts:117`). Below Full access, a saved "Always
        allow" approves it (`:121`). Else the generic approval card asks,
        with no held note: the note "This sends something on your behalf,
        so it asks you first." is only for the outbound guard
        (`:143`, `:158`).
     So a move asks less than a send. A send meets the outbound guard
     below Full access, and a move does not.
   - The tool-group size of `email` is 2200 tokens at `26a102f16`
     (`packages/phone-protocol/src/tool-groups.ts:13`). This commit set it
     to 1600. The reader did not read the later change.
   - Problems of section 5: "The approval model changed" (section 6 of
     `changelog.md`). The release note promises an ask, and the code asks
     only below Full access with no saved grant.
5. **Corrections of older lines.** Sections 3.12 (point 2), 3.13, 4.2 and
   4.5 get a note "(changed in v0.1.195)". Sections 3.8 (point 5) and 3.9
   get a note "(changed in v0.1.194)". Section 7
   gets the new files in the row of the Team Cloud and of the Email app.
   Section 8 gets points 24 to 26, and the problem table gets the new
   files.
6. **Lines that moved.** The column "At `eb9059671`" of the table of the
   section before is the column "Old" here. At `26a102f16`:

   | File | Old | At `26a102f16` |
   |---|---|---|
   | `server/index.ts` | `:1404`, `:1479`, `:1576-1604`, `:1651-1667`, `:1669-1672`, `:1899-1900`, `:2770`, `:2928` | `:1405`, `:1480`, `:1577-1605`, `:1652-1668`, `:1670-1673`, `:1900-1901`, `:2771`, `:2926` |
   | `server/index.ts` | `:7769-7771`, `:8229`, `:9630-9643`, `:9651`, `:9991-10017`, `:9999`, `:10925-10931`, `:11311-11321`, `:11545-11548` | `:7762-7764`, `:8222`, `:9623-9636`, `:9644`, `:9984-10010`, `:9992`, `:10918-10924`, `:11306-11316`, `:11540-11543` |
   | `server/index.ts` | `:12005` (the user routes), `:12712-12719`, `:12944`, the relay `:14107-14277`, `:14216-14220`, the Apps routes `:14626-14650`, the card routes `:14661-14720`, `:15018` | `:12003`, `:12710-12717`, `:12943`, `:14106-14276`, `:14215-14219`, `:14625-14649`, `:14660-14719`, `:15017` |
   | `server/routes/config.ts` | `:446-461`, `:447-458`, `:450-451`, `:452-453`, `:453-457`, `:454`, `:623-644`, `:130-137`, `:161-162` | `:449-464`, `:450-461`, `:453-454`, `:455-456`, `:456-460`, `:457`, `:626-648`, `:132-139`, `:164-165` |
   | `server/request-auth.ts` | `:322`, `:322-323`, `:432-435`, `:564-571`, `:611-616` | `:338`, `:338-339`, `:454-457`, `:587-594`, `:634-639` |
   | `server/department-access.ts` | `:108-116` | `:116-124` |
   | `server/email/host.ts` (at `54a74441f`, the same at `eb9059671`) | `:55-73`, `:107-113`, `:171`, `:184`, `:187`, `:191-192`, `:194`, `:210` | `:55-73`, `:107-113`, `:178`, `:191`, `:194`, `:198-199`, `:201`, `:218`. `:212-217` is `:220-228` and changed |
   | `server/email/client.ts` (at `54a74441f`) | `:416-417`, `:424-426`, `:439`, `:449`, `:470-473`, `:477-500`, `:484`, `:487-496` | `:461-462`, `:469-471`, `:484`, `:494`, `:515-518`, `:522-545`, `:529`, `:532-541` |
   | `server/email/tools.ts` (at `54a74441f`) | `:19-20`, `:37-40`, `:50`, `:60-63` | `:19-20`, `:37-40`, `:54`, `:64-67` |
   | `cloudflare/composio-broker/src/index.ts` | a line from 22 to 832, from 837 to 879, from 889 | 2, 6 and 9 higher |
   | `server/config.ts` | a line from 11 to 337, from 338 to 433, from 434 to 714, from 719 (not a changed line) | 1, 2, 3 and 0 higher |
   | `server/drivers/claude.ts` | `:988` (the Email reads, at `54a74441f`), `:960` (the bridge before the person's servers, at `238f2c67e`, the same at `eb9059671`) | `:777`, `:749`. The file lost 160 lines in this range. The reader found these two lines by their text and did not map the citations at `96ff84455` |

   `server/bot-visibility.ts:122-129` does not move. `server/store.ts`,
   `server/system-prompt.ts`, `server/tool-schema-profile.ts`,
   `server/contracts.ts`, `server/image-daily-cap.ts` and
   `server/routes/jobs.ts` change in this range for other features (a task
   in the bot save, a skill rule, short tool descriptions, engine status
   fields, a full check of the image cap, a shared wait for a job). None of
   these changes touches connected apps. The other citations of
   this file in `server/index.ts`, `server/config.ts` and the broker are at
   older commits, and the reader did not map them one by one.
   `cloudflare/composio-broker/src/index.ts` also gets the hosted MCP link
   routes (`32c943227`, `3a1718652`). [`mcp-server.md`](mcp-server.md)
   owns them.

## Changes up to `2bd09a761d` (v0.1.197)

This section reads the owned commit `9105c89f62` (#8692, first in v0.1.196)
of batch 21, for its mail and calendar parts. Each line is at
`2bd09a761d`. The release note: "Clouds with no connected apps wake far
less often." The wake of a Cloud home is in
[`automations.md`](automations.md), section "Changes up to `2bd09a761d`",
point 3. This section gives only what changes in connected apps.

1. **The inventory cache counts connection changes.**
   `server/composio-inventory-cache.ts` has 80 lines (70 in section 2.1).
   - A counter `forgotten` and a time `startedAt` are new
     (`server/composio-inventory-cache.ts:19-20`). `forgetInventory` adds one
     to the counter (`:49-53`). `connectionChanges` (`:71`),
     `connectionStarted` (`:73`) and `connectionStartedAt` (`:75`) read or
     set them.
   - Both are in memory. A restart sets them to 0 and null.
   - The counter is one number for the whole process. A change under
     another identity (the broker access of a team) also moves it.
   - `authorizeService` calls `connectionStarted()` when it starts a
     connection of this install, not one of a team
     (`server/composio.ts:882`).
2. **A pending connection is a third answer.** `connected()` now gives
   `boolean | "pending"` for each read app (`server/connected-reads.ts:433-435`,
   `:473`). `server/host/proactive.ts:98-102` maps a pending service to
   `"pending"`. A pending account is `INITIATED`, `INITIALIZING` or
   `PENDING` (section 3, point 5).
   - For the wake, a pending app counts as connected for 30 minutes after a
     connection started on this home (`SIGN_IN_OPEN_MS`,
     `server/host/routine-checks.ts:32`, `:412-414`). After that, or after a
     restart, it counts as not connected.
   - The check itself still reads only the apps that are `true`
     (`server/host/routine-checks.ts:245`). A pending app is never read.
3. Section 5 of `changelog.md`: "A turn or a wait that does not end" (the
   hourly wake with nothing to read) and "State lost at a restart or a
   crash" (the counter and the start time are in memory). The facts are in
   [`automations.md`](automations.md).

The lead checked these claims at `2bd09a761d`:

| Claim | Where | Result |
|---|---|---|
| `authorizeService` calls `connectionStarted()` only without a team access | `server/composio.ts:882` | Correct |
| `connected()` gives `boolean | "pending"` | `server/connected-reads.ts:433-435`, `:473` | Correct |
| A pending service maps to `"pending"` | `server/host/proactive.ts:98-102` | Correct |

Lines of this file that moved:

| Cite | Line at `2bd09a761d` |
|---|---|
| `server/composio-inventory-cache.ts:1-50` (section 3, point 5) | `:1-53` |
| `server/connected-reads.ts:466-470`, `:472-473` | `:467-471`, `:473-474` |

The lines of `server/connected-reads.ts` before `:433` do not move.

## Changes up to `68e42e6e61` (v0.1.198)

This section reads the owned commits `4dd22cbbb6` (#8780, "Sign in with
Composio and use your Composio For You apps") and `29501fc6a8` (#8808, its
fix of two checks) for the update to v0.1.198. Each line is at `68e42e6e61`, the tag
v0.1.198. Only the backend was read (`MEMORY.md`, 2026-12-02). The UI
files of the commit (`src/components/AppTile.tsx`, `PluginsPanel.tsx`,
`ComposioDashboardBanner.tsx`, `keys/ComposioSignIn.tsx`,
`keys/ComposioUsers.tsx`, `src/lib/app-catalog.ts`,
`src/lib/connected-apps.ts`, `src/state/config-status.ts`) get one line:
the Apps page counts only apps with an active account, folds the
signed-out apps into one group, and shows "N accounts" on a tile.

**Special terms of this section:**

- **Personal key**: a Composio key that starts with `uak_`. It belongs to
  one person, not to one project (`server/composio-project.ts:31-33`).
- **Composio For You**: the store of the apps that a person connected in
  Composio's own tools. Composio keeps it in a "consumer project" of an
  organization of the person (`server/composio-users.ts:77-81`).
- **Sign in with Composio**: a browser sign-in that gives the server a
  personal key (`server/composio-sign-in.ts:1-5`).

What changes:

1. **A personal key is accepted (reversal of v0.1.193).** Since v0.1.193 a
   `uak_` key was refused with the code `composio_personal_key`. That
   refusal is gone. The key save now does these steps
   (`server/routes/config.ts:452-479`):
   1. A key with a control character gets a 400. The text does not echo
      the key (`server/composio-project.ts:24-29`). The comment says that
      Node 22 `Headers` "quotes a refused value in its error, so a key
      with a line break would reach logs and replies" (`:24`).
   2. A key that starts with neither `ak_` nor `uak_` gets a 400 with
      `code: "composio_key_kind"`. A `ck_` key gets its own text
      (`server/composio-users.ts:332-336`).
   3. A personal key on a shared server, or while the key is held (point
      3), gets a 403 with `code: "composio_personal_key_shared"`
      (`server/routes/config.ts:461-463`).
   4. Else `personalKeyPatch` resolves the key (point 2) and makes a
      Session for the For You user (`server/composio-users.ts:103-110`).
   5. A project key that replaces a personal key does not keep the For
      You user (`server/routes/config.ts:466-467`). Its save sets
      `personal: {}` (`:471`).
   - Section 6 of `changelog.md`: a new row. The personal key was
     refused in v0.1.193 (`1df9e98ef`), with a text that sent the person
     to Composio Connect, and is accepted in v0.1.198.
2. **How a personal key finds the apps.** `resolvePersonalKey`
   (`server/composio-users.ts:82-99`) follows Composio's own CLI:
   1. Read the key's session (`/auth/session/info`, `:84`).
   2. List the organizations, at most 5 pages (`:35`, `:62-75`).
   3. Choose the organization: the one in the request, else the one of
      the key's session, else the only one. With several and no choice,
      the save keeps the key with an empty user and nothing uses it
      (`:89-90`, `:105`). `personalKeyStatus` then gives `choose: true`
      (`server/composio-session.ts:80-85`).
   4. `POST /org/consumer/project/resolve` with `x-org-id` gives the
      organization, the project and `consumer_user_id` (`:93-98`). The
      comment says that Composio "marks the resolve route internal"
      (`:80`). A user id that `COMPOSIO_USER_ID` refuses gives a 502 and
      nothing is saved (`:95-96`).
   5. Each later call with the key sends `x-user-api-key`, `x-org-id` and
      `x-project-id` (`server/composio-project.ts:42-71`). The scope is in
      a map in memory (`:40`). `projectApiKey` fills it again from
      `config.json` (`server/composio-session.ts:88-96`). With no scope,
      a call gets a 409: "Save your personal Composio key again in
      Settings" (`server/composio-project.ts:63`).
   6. A personal key has no auth configs of the person
      (`server/composio-project.ts:220-222`). A bot's pick of an auth
      config is refused (`:322-323`).
   7. A Session of a personal key is used only while it belongs to the
      For You user (`server/composio-session.ts:342-354`).
      `prepareProjectSession` refuses a personal key with no user
      (`:247-250`).
3. **Where the personal key is held back.** `index.ts` calls
   `holdPersonalKeyWhile(() => composioProjectShared() ||
   sessions.hasGuests())` (`server/index.ts:12002`). While the hold is
   true, `projectApiKey` gives `null` (`server/composio-session.ts:93`).
   So `connectionMode` falls to `"managed"` or `"unavailable"`
   (`server/composio.ts:144-148`), and the relay uses the broker. The
   comment: "every bot falls back as if no key were saved"
   (`server/composio-session.ts:61-62`).
   - `sharedProject` is wider than the old `sharedMembership`: it adds
     a second admin or an admin for a whole domain
     (`server/composio-users.ts:367-371`; `server/index.ts:860`).
   - The hold is read at each call. A guest who signs in moves the
     owner's bots from the personal apps to the broker's apps at once
     (derived from the code, not run).
   - A personal key does not move to My Cloud. `answerConnection` refuses
     it, and `connectionFingerprints` leaves it out
     (`server/cloud-connections.ts:229`, `:274`).
4. **Sign in with Composio** (`server/composio-sign-in.ts`, 84 lines,
   new).
   1. `start()` makes a PKCE verifier and its S256 challenge, and posts
      `/cli/create-session` with `scope: "user"` and `source:
      "<product>"` (`:34-42`).
   2. The answer is a session id. The page to approve is
      `<SIGN_IN_PAGE>?cliKey=<id>` (`:46`). `SIGN_IN_PAGE` is
      `OMB_COMPOSIO_WEB`, else `https://dashboard.composio.dev/` (`:11`).
   3. `poll()` asks `/cli/get-session` with the header
      `x-cli-session-secret: <verifier>` at most each 5 s (`:15`,
      `:59-64`). The wait stops after 10 minutes or at the expiry from
      Composio, whichever is first (`:13`, `:47`, `:55-58`).
   4. A 4xx answer ends the sign-in as `refused` (`:66-69`). A 5xx
      answer keeps it waiting (`:70`).
   5. When the status is `linked`, the server gives the key one time as
      `{state: "linked", key}`, and forgets the sign-in (`:72-75`). A key
      that does not start with `uak_` is refused (`:74`).
   6. One sign-in at a time for each server process (`:31`). A new
      `start()` replaces the old one.
   7. The routes `POST`, `GET` and `DELETE /api/connectors/composio-sign-in`
      (`server/routes/composio-users.ts:6-8`, `:59-69`) need the admin
      scope (`server/composio-sign-in.test.ts:131-133`). A shared server
      or a held key gets a 403 (`:61`).
   8. The key goes to the page. The page saves it "as a pasted one"
      (`server/routes/composio-users.ts:7`). On the desktop the page puts
      a key into the encrypted store before the config save, and the
      config save writes `apiKey: ""` (`server/routes/config.ts:647-663`).
   9. `29501fc6a8` lists `OMB_COMPOSIO_WEB` as a name that stays on the
      server and never goes into a bot's environment
      (`server/bot-box/env.test.ts:10`).
5. **The For You organizations.** `GET` and `POST
   /api/connectors/composio-users/organizations` list the organizations of
   the saved personal key and choose one (`server/routes/composio-users.ts:70-87`;
   `server/composio-users.ts:112-130`). This route checks `shared()` only,
   not the hold of point 3 (`server/routes/composio-users.ts:72`).
   `personalOrganizations` and `choosePersonalOrganization` call Composio
   with the key directly, not through `projectApiKey`
   (`server/composio-users.ts:113-130`). So with a guest present, an
   admin can still list or choose an organization with the key (derived,
   not run).
6. **Remove under a personal key deletes in Composio.** Before, Remove on
   a user that the app did not make only hid the account on this computer
   (v0.1.193). Now `onlyHidesHere` is false for a personal key
   (`server/composio-user-choice.ts:18-22`). So `removeService` and
   `removeAccount` delete the account in the person's For You store
   (`server/composio.ts:795-798`, `:847-849`). The comment says that "a
   removal here is one there too" (`server/composio-user-choice.ts:18-19`).
   - A bot still cannot remove: the For You user is "foreign", so its
     Session has `enable_connection_removal: false`
     (`server/composio-session.ts:184`;
     `server/composio-user-choice.ts:14-16`) (changed in v0.1.201: the
     flag is false for each user, not only for a foreign one. See the
     section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", point
     1).
7. **A project key adopts a user less often.** `decideUser`
   (`server/composio-users.ts:223-234`):
   - keeps the current user when it holds apps or when the person chose
     it (`:229`). The chosen user is a new field `chosen` in
     `composio-users.json` (`server/composio-user-choice.ts:32-33`,
     `:76-82`), set by `switchUser` (`server/composio-users.ts:416`,
     `:426`).
   - adopts only the one user that holds apps, from a whole listing
     (`:231-232`). The earlier preference for a `<product>_` user and
     for `default` is gone.
   - A refresh of the Apps page never adopts. It only reads
     (`rediscoverUser`, `:388-396`; the route
     `POST /api/connectors/composio-users/refresh`,
     `server/routes/composio-users.ts:3`, `:88-101`).
   - A discovery is kept for 3 minutes. A key save or a switch reads
     again (`server/composio-users.ts:136-137`, `:195-207`). A failed read
     is not kept (`:205`).
   - The discovery asks for `account_type: "ALL"`, because Composio
     "returns PRIVATE accounts only unless `accountType` is "ALL""
     (`server/composio-project.ts:351-353`, `:373`;
     `server/composio-users.ts:169`).
   - `switchTo` runs one switch at a time and checks `shared()` again
     just before the save (`server/composio-users.ts:380-386`, `:404-431`).
8. **Other calls send the scope headers.** The relay
   (`server/composio.ts:289`) and the toolkit list (`:980`) now use
   `projectHeaders`, so a personal key sends its scope.
9. **The config status** gives the last four of a personal key, the
   field `personal: {orgName, held?, choose?}`, and `personalKeysOff:
   true` while the key is held (`server/index.ts:11540-11541`). `29501fc6a8`
   corrects the end-to-end test of a Team Cloud for that field
   (`server/cloud-team.e2e.test.ts`).
10. **The data.** `config.json` → `composio` has a new field `personal:
    {orgId?, orgName?, projectId?}` (`server/config.ts:327-328`, `:427`).
    It holds no secret.
11. Section 5 of `changelog.md`:
    - "A secret or an access right in the wrong place" (v0.1.92, v0.1.193
      and others). The commit guards the personal key on a shared
      server, with a guest, and for My Cloud (point 3). Open: the key
      goes to the page (point 4.8). The GET of the sign-in route gives the
      key, and `mutatingPublicRoute` lets a loopback GET on the desktop
      through without the desktop owner header
      (`server/request-auth.ts:693-718`, `:794`). That list names GETs
      that "Hand out a stored secret to a loopback reader" (`:701-702`),
      but not this route. So a local program on the desktop can poll the
      route while the person signs in and take the key first (derived,
      not run). No shape of `ak_` or `uak_` is in the redaction lists
      (`shared/redact.ts:16-39`; `shared/publish-scrub.ts:41-58`).
    - "A feature added, then removed or reversed": the personal key
      (point 1), and Remove of a user that the app did not make (point 6).

The lead checks these claims:

| Claim | Where |
|---|---|
| A personal key is held while the server is shared or has a guest, and then no Composio call uses it | `server/index.ts:12002`; `server/composio-session.ts:88-96` |
| The sign-in GET gives the key one time | `server/composio-sign-in.ts:72-75`; `server/routes/composio-users.ts:64` |
| A loopback GET on the desktop passes without the owner header | `server/request-auth.ts:693-718`, `:794` |
| Remove under a personal key deletes in Composio | `server/composio-user-choice.ts:20-22`; `server/composio.ts:795-798`, `:847-849` |
| The organizations route does not check the hold | `server/routes/composio-users.ts:72` |

Lines of this file that moved. The old line is at `2bd09a761d`. For the
Composio files it is the same as at `eb9059671`, because they do not
change in `eb9059671..2bd09a761d`. A cite at `96ff84455` first takes the
map of the section "Changes up to `eb9059671` (v0.1.193)".

| File | Old line (at `2bd09a761d`) | Line at `68e42e6e61` |
|---|---|---|
| `server/composio-session.ts` | 12 to 14; 15 to 17; 18 to 55; 57; 59 to 209; 211 to the end | 1, 2, 3, 31, 37 and 40 higher. For example `projectApiKey` `:56-59` is `:87-96` (changed), `:195-197` is `:232-234`, `:240` is `:280`, `:284` is `:324`, `:305` is `:345` |
| `server/composio-project.ts` | 26 to 177; 178 to 277; 278 to 305; 307 to 311; 312 to 324; 325 to the end | 43, 45, 46, 47, 48 and 49 higher. For example `projectFingerprint` `:150` is `:193`, `authConfigPicks` `:232` is `:277`, `listConnectedAccounts` `:307` is `:354`, `deleteConnectedAccount` `:343` is `:392` |
| `server/composio-user-choice.ts` | 18 to 25; 26 to 67; 68 to the end | 6, 8 and 16 higher |
| `server/routes/config.ts` | 18 to 88; 90 to 452; 459; 461 to the end | 2, 3, 14 and 15 higher. `:453-454` (the personal key refusal) is gone. `:574-595` (at `96ff84455`) is not mapped |
| `server/cloud-connections.ts` | 12 to 227; 228 to the end | 1 and 2 higher |
| `server/composio-users.ts` | the whole file | rewritten (285 to 431 lines). `userForSavedKey` is `:272-290`, `alignAuthConfigs` `:247-268`, `decideUser` `:223-234`, `switchUser` `:400-431`, `discoverUsers` `:198-207` |
| `server/routes/composio-users.ts` | the whole file | `:1-113`. `GET` and `POST /api/connectors/composio-users` are `:88-111` |
| `server/composio.ts` | each line | no move. The lines `:289`, `:795`, `:847`, `:980` change in place |
| `server/host/proactive.ts` (the section "Changes up to `2bd09a761d`", point 2) | 21 to the end | 1 higher: `:98-102` is `:99-103` |

## 2. Files read completely

Line counts are at `96ff84455`. The files read at `3597bf62b6` are in
point 7 of the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)".

**The connector service**

| File | Lines |
|---|---|
| `server/composio.ts` | 953 |
| `server/composio-project.ts` | 358 |
| `server/composio-session.ts` | 326 |
| `server/composio-catalog.ts` | 330 |
| `server/composio-share.ts` | 121 |
| `server/composio-broker-access.ts` | 90 |
| `server/composio-files.ts` | 71 |
| `server/composio-inventory-cache.ts` | 70 (80 at `2bd09a761d`, changed in v0.1.196) |
| `server/composio-sign-in.ts` (new in v0.1.198, read at `68e42e6e61`) | 84 |
| `server/composio-users.ts` (read at `68e42e6e61`) | 431 |
| `server/routes/composio-users.ts` (read at `68e42e6e61`) | 113 |
| `server/composio-inventory-schema.ts` | 30 |
| `server/cloud-connected-apps.ts` | 228 |
| `server/cloud-connections.ts` | 283 |
| `server/team-connections.ts` | 425 |
| `shared/composio-storage.ts` | 26 |
| `shared/connector-availability.ts` | 28 |
| `shared/connector-account-link.ts` | 37 |
| `electron/managed-composio.mjs` | 120 |
| `electron/secure-credentials.mjs` | 93 |
| `server/testing/fake-composio-project.ts` | 122 |

**The proxy, the relay helpers and the grants**

| File | Lines |
|---|---|
| `server/connector-proxy.ts` | 434 |
| `server/connector-advertisement.ts` | 163 |
| `server/connector-discovery-fallback.ts` | 70 |
| `server/connector-signed-out-hint.ts` | 30 |
| `server/connector-scope-hint.ts` | 132 |
| `server/connector-account-hint.ts` | 144 |
| `server/connector-arguments.ts` | 217 |
| `server/connector-verdict.ts` | 203 |
| `server/connector-app-tools.ts` | 242 |
| `server/connector-tools-list.ts` | 97 (105 at `b73c43d5e`, read completely) |
| `server/connector-tools-list.test.ts` (read at `b73c43d5e`, the new tests only) | 259 |
| `server/parent-port.ts` (new in v0.1.192, read at `b73c43d5e`) | 74 |
| `server/connector-tools.ts` | 48 |
| `shared/connector-scopes.ts` (a re-export) | 1 |
| `packages/phone-protocol/src/connector-scopes.ts` | 149 |
| `server/inherited-apps.ts` | 31 |
| `server/drivers/turn-mcp.ts` | 129 |

**Mail, calendar and sends**

| File | Lines |
|---|---|
| `server/email/service.ts` | 325 |
| `server/email/host.ts` | 211 (234 at `54a74441f`) |
| `server/email/instructions.ts` | 34 (35 at `54a74441f`) |
| `server/email/client.ts` (read at `54a74441f`) | 505 |
| `server/email/tools.ts` (read at `54a74441f`) | 68 |
| `server/email/README.md` (read at `54a74441f`) | 7 |
| `server/email/drafts-attachments.test.ts` (new in v0.1.190) | 151 |
| `server/bot-attachment.ts` (read at `54a74441f`) | 299 |
| `packages/phone-protocol/src/tool-groups.ts` (read at `54a74441f`) | 33 |
| `server/connected-reads.ts` | 655 |
| `server/read-and-draft.ts` | 188 |
| `server/outbound-hold.ts` | 119 (118 at `54a74441f`) |
| `server/outbound-requests.ts` | 90 |
| `server/cloud-send-kinds.ts` | 437 |
| `server/auto-approve.ts` | 165 |
| `server/host/person-calendar.ts` | 42 |
| `packages/phone-protocol/src/outbound.ts` | 179 |

**Routes and cards**

| File | Lines |
|---|---|
| `server/routes/connectors-listing.ts` | 51 |
| `server/routes/cloud-connections.ts` | 110 |
| `server/routes/team-connections.ts` | 180 |
| `server/routes/chat-apps.ts` (border: MCP app frames, not connected apps) | 125 |
| `server/host/connector-cards.ts` | 92 |
| `server/host/connect-card-settle.ts` (read at `741b0e8684`, changed after v0.1.198) | 106 |

**The UI**

| File | Lines |
|---|---|
| `src/components/ConnectorCard.tsx` | 247 |
| `src/components/ConnectorAlsoUseful.tsx` | 90 |
| `src/components/SidebarConnectApps.tsx` | 98 |
| `src/components/AppsSection.tsx` | 32 |
| `src/components/ConnectionDetail.tsx` (not this feature: phone pairing) | 40 |
| `src/components/SavedKeysReset.tsx` | 54 |
| `src/components/AppGrantPrompt.tsx` | 232 |
| `src/components/MemberApps.tsx` | 121 |
| `src/components/bot-settings/AccessSection.tsx` | 920 |
| `src/components/bot-settings/useBotApps.ts` | 117 |
| `src/lib/connector-oauth.ts` | 55 |
| `src/lib/connected-apps.ts` | 69 |
| `src/lib/connected-apps-cache.ts` | 81 |
| `src/lib/connector-grants.ts` | 94 |
| `src/lib/bot-app-access.ts` | 61 |

**Tests and checks**

| File | Lines |
|---|---|
| `server/composio.test.ts` | 1594 |
| `server/composio-auth-configs.test.ts` | 443 |
| `server/composio-catalog.test.ts` | 302 |
| `server/composio-reuse.test.ts` | 183 |
| `server/composio-service-slugs.test.ts` | 157 |
| `server/composio-inventory.test.ts` | 152 |
| `server/composio-inventory-shared.test.ts` | 122 |
| `server/composio-files.test.ts` | 81 |
| `server/composio-broker-access.test.ts` | 59 |
| `server/composio-availability.test.ts` | 43 |
| `server/cloud-connected-apps.test.ts` | 416 |
| `server/connector-proxy.test.ts` | 893 |
| `server/connector-scope-hint.test.ts` | 116 |
| `server/connected-app-tools.e2e.test.ts` | 192 |
| `server/routes/connectors-listing.test.ts` | 59 |
| `shared/connector-scopes.test.ts` | 218 |
| `shared/composio-storage.test.ts` | 72 |
| `electron/managed-composio.test.mjs` | 211 |
| `scripts/verify-connected-apps.ts` | 252 |
| `src/components/ConnectorCard.test.ts` | 84 |
| `src/components/ConnectorCard.refusal.test.ts` | 76 |
| `src/components/ConnectorAlsoUseful.test.ts` | 89 |
| `src/components/SidebarConnectApps.test.ts` | 59 |
| `src/components/SidebarConnectApps.dom.test.ts` | 35 |
| `src/lib/connected-apps-cache.test.ts` | 79 |
| `src/lib/connector-grants.test.ts` | 147 |
| `src/lib/bot-app-access.test.ts` | 85 |
| `src/components/bot-settings/AccessSection.test.ts` | 457 |
| `src/components/bot-settings/useBotApps.test.ts` | 78 |
| `src/components/bot-settings/useBotApps.dom.test.ts` | 150 |
| `src/components/bot-settings/ConnectorScopesControl.dom.test.ts` | 45 |

**Documents**

| File | Lines |
|---|---|
| `docs/composio.md` | 256 |
| `docs/verification/connected-apps-oauth.md` | 37 |
| `docs/verification/gmail-drafts.md` | 49 |
| `docs/verification/full-access.md` | 71 |
| `docs/superpowers/plans/2026-08-31-04-connector-scopes.md` | 158 |
| `docs/superpowers/specs/2026-09-30-per-bot-tool-scoping-design.md` | 300 |
| `cloudflare/composio-broker/README.md` | 207 |
| `apps/docs/content/docs/connected-apps/index.mdx` | 82 |
| `apps/docs/content/docs/connected-apps/multiple-accounts.mdx` | 27 |
| `apps/docs/content/docs/connected-apps/self-hosted-composio.mdx` | 31 |
| `apps/docs/content/docs/connected-apps/github-sign-in.mdx` (border: GitHub CLI sign-in, not Composio) | 47 |
| `apps/docs/content/docs/connected-apps/meta.json` | 5 |
| `apps/docs/content/docs/troubleshooting/connected-apps.mdx` | 30 |

**Read in ranges** (the file is too large, or only a part is about this
feature):

| File (lines) | Ranges |
|---|---|
| `server/index.ts` (15258) | 115-120, 394-410, 465-469, 641-646, 1350-1380, 1470-1480, 1575-1690, 1890-1940, 2415-2430, 2765-2790, 2905-2960, 6430-6500, 7775-7800, 8236-8252, 9079, 9515-9525, 9655-9700, 10978-10992, 11330-11360, 11470-11480, 11578-11592, 11664-11674, 11949-11951, 12040-12046, 12665-12770, 14130-14335, 14730-14835, 15127, 15210 |
| `server/store.ts` (2256) | 1-6, 38, 300-330, 1455-1504 |
| `server/config.ts` (1227) | 340-348, 450-456, 700-815, 866-905, 980-995 |
| `server/routes/config.ts` | 398-425, 570-605 |
| `server/routes/bot-patch.ts` | 268-350, 615-660, 695-712 |
| `server/request-auth.ts` | 312-320, 370-420, 472-475, 533-540, 575-592, 636-650 |
| `server/host/team-connections-host.ts` | 199, 230-335 |
| `electron/main.mjs` | 360-450, 1100-1135, 1205-1232, 2730-2750, 2850-2875 |
| `src/components/PluginsPanel.tsx` (807) | 52-130, 131-400, 440-488, 600-656, 750-807 |
| `src/components/AppTile.tsx` (301) | 50-180, 198-301 |
| `server/email/tools.ts` | 19-45 (read completely at `54a74441f`, see above) |
| `server/drivers/claude.ts` | 1045-1060 |
| `cloudflare/composio-broker/src/index.ts` | 107-110, 297, 312-322, 712-722. At `b73c43d5e` (902 lines): 1-30, 290-445, 655-790, 848-851 |
| `cloudflare/composio-broker/src/common.ts`, `sharing.ts` (at `b73c43d5e`) | `common.ts` 14-16. `sharing.ts` (89) 39-89 |
| Small helpers | `server/connector-request-items.ts` 1-35, `src/lib/connector-poll.ts` 1-44, `src/lib/connector-status.ts` 1-74, `src/lib/mcp-sign-in.ts` 26-36, `packages/phone-protocol/src/wire.ts` 240-260, `src/state/store.tsx` 1526-1556, 2805-2830, `src/components/PluginsPanel.grants.test.ts` 190-260 |

## 3. How it works

### 3.1 The two modes and where the secret is

1. `connectionMode(cfg)` gives one of three modes
   (`server/composio.ts:143-147`):
   - `"self-hosted"` when a project key is saved.
   - else `"managed"` when broker access is present.
   - else `"unavailable"`.
   A saved key wins. An empty key `""` means "cleared", and the broker takes
   over again at once (`server/composio-session.ts:53-56`,
   `server/composio.test.ts:731-755`).
2. **The project key on the desktop.** The desktop keeps secrets in
   `credentials.bin` in the Electron user data folder. It is a JSON document
   encrypted with Electron `safeStorage` (`electron/main.mjs:364`,
   `:385-398`). The key name is `composioApiKey`. At start, a packaged app
   moves a plain `ak_…` key out of `config.json` into that store, blanks the
   field and deletes the old `key` and `url` fields of the two-key flow. It
   writes through a temporary file and a rename, mode `0600`
   (`electron/main.mjs:400-433`).
3. The desktop gives the key to the server process as the environment
   variable `COMPOSIO_API_KEY` (`electron/main.mjs:1124-1126`). The server
   copies it into `cfg.composio.apiKey`. The environment wins over the file
   (`server/config.ts:715`, `:734-735`). `config.json` keeps only
   `composio.userId` and `composio.sessionId`, and `apiKey: ""` as a
   tombstone "so no older plaintext survives the merge"
   (`server/routes/config.ts:574-595`).
4. **Saving a key.** `PATCH` config with a non-blank key first runs
   `prepareProjectSession`. A key that does not start with `ak_` gives
   "Composio project API keys start with ak_". A key that Composio refuses
   gives a 400, and nothing is saved (`server/composio-session.ts:195-197`,
   `server/routes/config.ts:405-416`). A blank key clears `apiKey` and
   `sessionId`. The saved key loses the white space around it
   (`238f2c67e:server/config.ts:40`, `:345`) (changed in v0.1.184).
   Since v0.1.193 the route first refuses a personal `uak_` key
   (changed in v0.1.198: a personal key is accepted, see the section
   "Changes up to `68e42e6e61` (v0.1.198)", point 1). Then,
   except on a shared server, it can choose another Composio user of the
   project before `prepareProjectSession` (`eb9059671:server/routes/config.ts:447-458`)
   (changed in v0.1.193). The section "Changes up to `eb9059671`
   (v0.1.193)", point 1, has the details.
5. **The broker token on the desktop.** When the person has no own key, the
   Electron main process registers the installation with the broker
   (`electron/managed-composio.mjs:57-120`):
   1. If a token is held, it sends `GET {url}/v1/me` with
      `Authorization: Bearer <token>`, `redirect: "error"`, 8 s. Only a 401
      deletes the token. "Only a definitive auth failure rotates the
      credential, so an outage never strands authorized accounts"
      (`:73-88`).
   2. Else it sends `POST {url}/v1/installations` with `{}`, 15 s. The answer
      must have a 64-hex `token` and an `installationId`. It saves both in the
      encrypted store (`:89-105`).
   3. Any failure only logs "connected-apps registration failed" and keeps
      the old values (`:106-110`).
   4. A broker URL needs HTTPS, or HTTP on loopback, with no user, query or
      fragment (`:23-35`). The default URL is used only by a shipped build,
      "so development and tests never register" (`:16-21`).
   5. `OMB_COMPOSIO_BROKER=off` (also `0`, `false`, `no`) stops all traffic
      to the broker (`:6-9`).
6. The desktop gives the broker URL and token to the server as
   `OMB_COMPOSIO_BROKER_URL` and `OMB_COMPOSIO_BROKER_TOKEN`. It first
   deletes any inherited values (`electron/managed-composio.mjs:45-55`).
   Later changes go by a parent-port message
   `{type: "<product>:managed-composio", access}`
   (`electron/main.mjs:1216-1227`, `server/composio-broker-access.ts:27-44`,
   `server/index.ts:1477`). `access: null` clears the access. Since
   v0.1.192 the server hears that port through one dispatcher, which keeps
   a message that comes before a receiver registers
   (`b73c43d5e:server/parent-port.ts:1-8`, `:42-68`,
   `b73c43d5e:server/index.ts:1478`) (changed in v0.1.192).
7. **An unreadable store.** A macOS keychain can say "temporarily
   unavailable" at launch. The desktop tries again after 100, 200, 400 and
   800 ms (`electron/secure-credentials.mjs:1-40`). "Unavailable" must never
   look like "empty", or "a caller would register a fresh installation over
   the real one". While the store is unreadable, the desktop:
   - loads no saved keys and refuses every write: "Writing from an unread
     store would drop the secrets it could not read"
     (`electron/main.mjs:378-389`).
   - does not register with the broker (`electron/main.mjs:1211-1214`).
   - tells the server `OMB_CREDENTIAL_STORE=unavailable`
     (`electron/main.mjs:1127`). The server then answers
     `credentialStore: "unavailable"` "so the UI keeps its list instead of
     wiping it" (`server/composio.ts:153-162`).
8. **Reset saved keys.** After the person confirms, the desktop renames the
   file to `credentials.bin.unreadable-<ms>` and restarts with an empty store.
   A store that was read is never touched. Only `ENOENT` counts as moved
   (`electron/secure-credentials.mjs:42-61`, `electron/main.mjs:2746-2747`).
9. **A Cloud home** has its own broker installation
   (`server/cloud-connected-apps.ts`). Its token is in
   `<data>/connected-apps-installation.json`, mode `0600`,
   `{version: 1, brokerUrl, installationId, token}`. No backup carries the
   file (`:18-32`, `:168-170`, `server/workspace-backup-policy.test.ts:72-75`).
   The rules:
   - A token on the volume serves at once. Then `GET /v1/me` checks it
     (`:190-193`).
   - Only a 401 registers again. A 5xx, a 429 or a network error keeps the
     token (`server/cloud-connected-apps.test.ts:117-141`).
   - With no token, the server keeps booting and tries again after 30 s,
     1 min, 2 min, 5 min, 10 min, then every 30 min, plus 0 to 20 % jitter
     (`:20-21`, `:115-120`).
   - It never uses a token that it could not save: "An unsaved token would be
     a different installation after the next restart, its connected accounts
     left behind" (`:176-177`).
   - A file that cannot be read, or of another version, is kept as it is
     (`:63`, `:72`, `:81`).
   - A file with invalid JSON reads as "none" (`:75`). Valid JSON of the
     wrong shape also reads as "none" when its version is 1 or missing
     (`:76-80`). The next registration then writes over the file.
   - A token goes only to the broker that issued it (`:82-83`) (changed
     in v0.1.201: the old and the new address of the managed broker are
     one service. See the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", point 2).
   - A saved project key wins, and then the home sends the broker nothing
     (`:150-153`).
   - `OMB_CLOUD_CONNECTED_APPS_GRANT` is a proof of a paid Cloud. The home
     sends it with `PUT /v1/installation/cloud {grant}` (`:122-146`). Plans
     and billing are out of scope.
10. **Where the key never goes.** The bridge gets "only this boot's loopback
    token; project and broker credentials never leave the harness"
    (`server/composio.ts:247`). The settings status returns only a hint of the
    key (`server/index.ts:11584-11587`). Caches are keyed by a SHA-256
    fingerprint of the kind, the endpoint and the credential, "so no
    plaintext copy" of the key is kept (`server/composio.ts:103-112`,
    `server/composio-project.ts:149-152`).

### 3.2 The Session (project-key mode)

1. `ensureProjectSession(cfg, wanted)` (`server/composio-session.ts:284-303`):
   1. No key gives "No Composio project key configured".
   2. It reads the saved Session: `GET /tool_router/session/{id}`, 15 s.
      A 404 gives null (`:104-112`).
   3. It reuses the Session when the echo has `multi_account.enable === true`
      and every wanted auth config is in it (`:85-89`, `:114-126`).
   4. Else it tries to change the auth configs in place with
      `PATCH /tool_router/session/{id}`. The id and the MCP address stay
      (`:246-260`).
   5. Else it makes a new Session (`prepareProjectSession`, then
      `adoptProjectSession`).
2. **Create.** `POST /tool_router/session`, 30 s, with `user_id`,
   `manage_connections {enable, enable_wait_for_connections,
   enable_connection_removal}` all true (changed in v0.1.201:
   `enable_connection_removal` is false for each user. See the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)",
   point 1) (since v0.1.193,
   `enable_connection_removal` is false for a foreign user, and the
   request also carries the account limits of `composio-users.json`:
   `eb9059671:server/composio-session.ts:142`, `:147`) (changed in
   v0.1.193), `multi_account {enable: true,
   max_accounts_per_toolkit: 10, require_explicit_selection: true}`, and
   `auth_configs` only when not empty (`:39-51`, `:128-157`). 10 is the
   maximum of Composio (range 2 to 10, `:37-38`).
   - If Composio refuses named auth configs (400, 404, 409 or 422), the
     server drops the configs that the message names, or all of them, and
     tries again. "No config may block the rest" (`:140-157`).
   - A final failure gives "Composio rejected this key (HTTP n)" (`:158`).
3. **The Composio user.** A new Session keeps the Composio user id of the
   old one: "Connections belong to the Composio user, not the Session"
   (`:201-213`). A new user id is `<product>_<uuid>` (`:207`, `:216`).
   `adoptProjectSession` saves `userId` and `sessionId` with `saveConfig`
   (`:230-244`).
4. **Reuse of an earlier user** (opt-in, `reuseEarlierUser`):
   1. A fresh personal installation reads up to 4 pages of all connected
      accounts of the project (`EARLIER_USER_PAGES`, `:164-187`).
   2. It takes the one `<product>_*` user with an `ACTIVE` account. It takes
      none when it finds 0 or more than 1 such user, when it reaches the page
      limit, or on an error.
   3. The config route passes `reuseEarlierUser: !sharedMembership()`
      (`server/routes/config.ts:409`). Since v0.1.193 it passes
      `!sharedMembership() && !chosen.discovered`, so this reuse runs only
      when the discovery of the users did not run
      (`eb9059671:server/routes/config.ts:454`) (changed in v0.1.193). A Team Cloud or a shared server never
      looks, "because every member's bots would then get that person's apps"
      (`docs/composio.md:91`).
5. **The MCP address** of a Session is trusted only when it is HTTPS on
   `composio.dev` or a subdomain, or on the origin of an explicit
   `OMB_COMPOSIO_API`. Otherwise "Composio returned an untrusted Session MCP
   URL" (`:58-83`).
6. **The account cap of an old Session.** `raiseAccountCap` sends a `PATCH`
   with `multi_account` once for each boot when the echo cap is below 10.
   A failure only logs, and "this link goes ahead" (`:262-282`).
7. **Memory for each boot** (lost at a restart by design): the upgrade
   attempts and the auth configs that Composio refused (`:91-102`).
8. **Auth configs** (the person's own OAuth app in their Composio project,
   for an app such as Xero that Composio does not sign in itself):
   - The list is read with `GET /auth_configs?is_composio_managed=false`, up
     to 20 pages, cached 60 s, 15 s after a failure. A failed read keeps the
     last list (`server/composio-project.ts:67-69`, `:113-174`).
   - For each app, the newest enabled config wins, unless a bot named one
     (`:176-199`).
   - A bot names a config with `auth_config_id: "ac_…"` in
     `COMPOSIO_MANAGE_CONNECTIONS`. The server checks it (exists, same app,
     not managed, enabled) and saves the pick in
     `<data>/composio-auth-configs.json`, mode `0600`, keyed by the project
     fingerprint, with no key (`:224-285`).
   - When a config has "enabled for Tool Router" off, the server turns it on
     with `PATCH /auth_configs/{id}`. A key without that right gives a 409
     with advice (`:209-222`, `server/composio-session.ts:305-326`).
   - The managed mode cannot use an auth config of the person. The answer is
     a 409 that tells the person to add a project key
     (`shared/connector-availability.ts:22-28`). X (Twitter) is always off in
     the managed mode (`:3`, `:11-17`).
9. **A Team Cloud member** uses a Session only while its `user_id` is the
   member's. A Session for another user throws "Composio returned a Session
   for another user" (`server/composio-session.ts:291-301`). Member Session
   ids are kept by a callback, never in `config.json` (`:221-228`).

### 3.3 The inventory: what is connected

1. **Project-key mode** (`server/composio.ts:445-457`). It runs two reads
   at the same time:
   - the Session toolkits: `GET /tool_router/session/{id}/toolkits?limit=50&is_connected=true`,
     15 s, up to 100 pages (`:320-348`). "Unfiltered, this endpoint pages
     through the whole marketplace 50 at a time" (`:329-330`).
   - the connected accounts of the user: `GET /connected_accounts?limit=50&order_by=updated_at&order_direction=desc&user_ids=…`,
     up to 100 pages (`server/composio-project.ts:302-340`).
   A failed account read (a scoped key can lack the right) does not throw. It
   marks the inventory `complete: false`. Since v0.1.193 the accounts that
   the person stopped using for a foreign user are left out
   (`eb9059671:server/composio.ts:219-226`, `:466`) (changed in v0.1.193).
2. **Managed mode**: `GET /v1/connectors/connected` on the broker. A reply
   with no `complete` field counts as complete. Only `complete: false` is
   incomplete (`server/composio.ts:425-444`).
3. **Strict schemas** decide "complete" (`server/composio-inventory-schema.ts:3-30`):
   - `ACCOUNT_ID = /^[A-Za-z0-9][A-Za-z0-9_-]{0,127}$/`.
   - `TOOLKIT_SLUG` refuses the literal `__proto__`.
   - each toolkit item needs an account or `is_no_auth: true`.
   A repeated cursor, the page limit or a bad item gives `complete: false`,
   not an error.
4. **One app's state** (`server/composio.ts:377-389`):
   - `connected` = any account is `ACTIVE`.
   - `pending` = any account is `INITIATED`, `INITIALIZING` or `PENDING`.
   - `status` = the active one, else the pending one, else the first, else
     `"not_connected"`.
   A no-auth toolkit counts as connected (`:391-418`). Accounts are sorted
   newest first. An invalid id is dropped (`:350-369`).
5. **Three readers, three rules:**
   1. **What a person sees** (`sharedConnectedInventory`): one read is shared
      for 20 s. Only a complete read is kept. A start or a removal of a
      connection forgets it. A read that began before that is not kept. "A
      bot's tool call never reads it" (`server/composio-inventory-cache.ts:1-50`).
      A status check that differs from the kept copy also forgets it
      (`server/composio.ts:700-704`).
   2. **Which app owns a tool name** (the service slugs): fresh for 60 s,
      served stale up to 5 min while one read runs behind it, then awaited. A
      failed read answers the last good list for the same backend
      (`server/composio.ts:555-606`). The list exists so that
      `BLAND_AI_MAKE_CALL` is not caught by a grant of `bland` (`:555-563`).
   3. **A check that gates a call** (`verifiedConnectedServiceSlugs`): never
      cached. It throws "Connected-app inventory is incomplete; account
      discovery did not finish." (`:473-477`). A team bridge refuses the
      opaque `COMPOSIO_PROXY_EXECUTE` when this check fails
      (`server/host/team-connections-host.ts:315-326`).
6. **The route** `GET /api/connectors/connected`
   (`server/routes/connectors-listing.ts:30-48`):
   - When the mode is not configured: `{configured: false, credentialStore:
     "unavailable" | "ok", services: {}}`, with no read.
   - Else: `{configured: true, credentialStore: "ok", inventoryComplete,
     services}`. Only the header `cache-control: no-cache` (the Refresh
     button) forces a fresh read.

### 3.4 How the bridge reaches a turn

1. **Mount.** A direct turn mounts the bridge when
   `bot.composio !== false`, the mode is configured and the engine has the
   capability `composioMcp` (`server/index.ts:7786-7788`). The capability
   `mcpToolsFoundByName` (only the Claude driver) chooses dotted tool names
   (`gmail.search_emails`). Other engines get `gmail_search_emails`
   (`server/contracts.ts:268-272`, `server/drivers/claude.ts:1944`).
2. `appsIntegrations` (`server/host/team-connections-host.ts:263-277`)
   builds:
   - `composio`: the bridge of the installation or the team.
   - `composioOwn`: on a Team Cloud turn that acts for a member who has own
     apps, a second bridge with that member's access and a token with
     `connectorsFor: <person>`.
3. **The token.** It is an internal capability of kind `"connectors"`
   (`server/index.ts:1574-1602`). It is stable for each bot, thread and set of
   grants (`:1649-1665`). The server refuses to mint one for a turn that is
   not active (`:1667-1670`). Each path under `/api/internal/connectors/`
   refuses another kind: "this internal capability cannot access that
   service" (`:12750-12757`).
4. **The command** (`server/composio.ts:219-259`): the server's own Node
   binary with `SPAWNED_PROXIES.connectors`, and these variables:
   - `ELECTRON_RUN_AS_NODE=1`.
   - `OMB_CONNECTOR_UPSTREAM_URL=<harness>/api/internal/connectors/mcp`.
   - `OMB_CONNECTOR_UPSTREAM_HEADERS={"authorization":"Bearer <token>"}`.
   - `OMB_HARNESS_URL`, `OMB_CONNECTOR_TOKEN`, `OMB_BOT_ID`, `OMB_THREAD_ID`.
   - `OMB_CONNECTOR_ALLOWED_TOOLS`: the grants as JSON.
   - `OMB_CONNECTOR_SERVICE_SLUGS`: the connected slugs.
   - `OMB_CONNECTOR_APP_TOOLS` and `OMB_CONNECTOR_APP_TOOL_NAMES`.
   The token has its own name because "Codex flattens all mounted MCP env
   into one environment" (`:251`).
5. **Limits at the start of a turn.**
   - The start waits at most 5 s (`TURN_START_SLUGS_WAIT_MS`) for the slugs
     when it holds no list. Then it starts without them
     (`server/composio.ts:235`, `:603`,
     `server/composio-service-slugs.test.ts:121-150`).
   - A grants list or a slug list over 32 KiB is not sent. The tool list
     then stays unfiltered, and "grants are enforced per call"
     (`server/composio.ts:224-241`, `server/connector-advertisement.ts:6-13`).
   - A bot with no grants causes no read of the slugs
     (`server/composio-service-slugs.test.ts:152-156`).
6. **The order of servers** of a turn on the ACP family and the Muse Code
   path: `agents`, `browser`, `data`, `email`, `device`, `computer`, then
   the person's own servers, then `composio` and the own-apps server last
   (`238f2c67e:server/drivers/turn-mcp.ts:33-58`) (changed in v0.1.187). At
   `96ff84455` the bridge came second, after `agents`. A name clash keeps
   the built-in (`server/drivers/turn-mcp.ts:31-42`). The Claude driver
   still mounts the bridge before the person's servers
   (`238f2c67e:server/drivers/claude.ts:960`, `:1005-1009`). The bridge
   always stays a stdio process, also for engines that take URL servers
   (`:87-107`).
7. **The tool budget.** The bridge is one of the proxies that read their own
   share from `OMB_TOOL_LIMIT` (`server/drivers/turn-mcp.ts:65-79`). The
   budget itself is in `agent-tools.md`. The bridge also fits its list into
   a share of a byte budget for the whole session, `OMB_TOOL_LIST_SHARE`
   (`238f2c67e:server/connector-proxy.ts:270-274`) (changed in v0.1.184).
8. **Errors.**
   - A room (group) turn catches an error of `appsIntegrations`. It appends
     "connected apps are unavailable — <error>" and does not start the turn
     (`server/index.ts:9661-9674`).
   - A direct turn has no local catch at that line (`:7786-7788`).
9. **The prompt part** "Connected apps" is `composioSystemPrompt(connectorTools)`
   plus `describeConnectorScopes(connectorScopes)`, only when the bridge is
   mounted (`server/index.ts:8249`). A room member turn gets the same part
   since `49b9ec2b5`. Before, it had the bridge and no part
   (`fa1a92378:server/index.ts:10012`, direct turn `:8239`) (changed after
   v0.1.187). An example of the scope sentence: " This
   bot may use only these connected apps: gmail (read only), slack (read and
   write). Do not try others, and do not write to a read-only one."
   (`packages/phone-protocol/src/connector-scopes.ts:136-149`).

### 3.5 The bridge (`server/connector-proxy.ts`)

The bridge is a stdio MCP server. stdout carries MCP. Logs go to stderr
(`:1-2`). It never talks to Composio. It talks only to the relay.

1. **`initialize`.** It forwards the frame with a 1 s limit and ignores a
   failure. It always answers itself with `serverInfo {name:
   "<product>-connectors", version: "1"}`. "A stalled provider must never keep
   the local MCP client from mounting the connector tools" (`:38`,
   `:316-329`).
2. **`server/discover`** gets -32601 at once (`:330-336`).
3. **`tools/list`** (`:283-305`, `:386`):
   1. Two tries, 500 ms apart, 3 s in all. "Antigravity's CLI drops a stdio
      server whose tool list is not back ~5 s after it starts" (`:40-42`).
   2. A 4xx other than 429, or a result that is not a list, is a refusal. The
      bridge then lists no tools.
   3. A timeout, a dropped connection, a 5xx, a 429, a JSON-RPC error or an
      unreadable reply is an outage. The bridge then lists the four meta
      tools, with the note "(The connected-apps service did not answer when
      this session started; if a call fails, try it again shortly.)"
      (`server/connector-discovery-fallback.ts:1-70`). This is the fix of
      v0.1.177.
   4. Then, in order: the grants filter, two new parameters (`auth_config_id`
      and `find`) on `COMPOSIO_MANAGE_CONNECTIONS`, the named app tools, the
      schema profile, the tool-count cap (`:238-273`) and the session share
      (`238f2c67e:server/connector-proxy.ts:273`) (changed in v0.1.184).
4. **The grants filter** (`server/connector-advertisement.ts:96-111`):
   - `COMPOSIO_MANAGE_CONNECTIONS` is always listed, so a bot with no grants
     can still ask for a sign-in.
   - The meta tools are listed when any grant exists.
   - An app tool is listed when its app has `"*"` or its exact name.
   - A grants map with any bad entry reads as null, and the list stays
     unfiltered (`:53-79`).
   - At Full access, and only for a bot with no scopes, the app sandbox tools
     (`COMPOSIO_REMOTE_WORKBENCH`, `COMPOSIO_REMOTE_BASH_TOOL`) are added
     (`:26-31`).
5. **`tools/call`** (`:337-388`):
   1. The bridge fits the arguments to the schema of that tool, if the tool
      was listed (section 3.7).
   2. A name that ends in `MANAGE_CONNECTIONS` is caught. It never reaches
      Composio (section 3.6) (changed: this holds only for the actions
      `add`, `connect` and `initiate` and for `find`. Each other action
      goes to the relay. See the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", point 1).
   3. A name that ends in `WAIT_FOR_CONNECTIONS` gets a local answer: the
      app "is handling connection completion and will continue the task
      automatically" (`:368-371`). The model cannot hold a turn open for a
      sign-in.
   4. A named app tool becomes one `COMPOSIO_MULTI_EXECUTE_TOOL` call
      (section 3.8).
   5. Other calls go to the relay. The answer gets the signed-out hint and
      the argument notes.
6. **Numbers.** A number in `params.arguments` that does not survive a round
   trip (above 2^53, `1e400`, a lossy decimal) stops the call: "This
   connected-app call was not sent: an argument contains a numeric literal
   that cannot be preserved. Send precision-sensitive IDs as JSON strings…"
   (`:397-425`).
7. **Limits.** A reply over 20 MiB fails with "connector response exceeded
   20 MB" (`:37`, `:84-103`). A call waits up to 10 min (`:39`). The bridge
   keeps one upstream `mcp-session-id` for its life (`:57`, `:137-138`).
   At `3597bf62b6` the bridge replaces the id each time that an answer
   carries one, also a refused answer, and it frees the body of a refused
   answer. The lines are `:40`, `:90-110`, `:60` and `:145-146` (changed in
   v0.1.200: see the section "Changes up to `3597bf62b6`", point 10).
8. **Errors.** An error of `tools/call` becomes an `isError` text result.
   Other methods get JSON-RPC error -32000 (`:389-394`). stdin close ends the
   process with code 0 (`:434`).
9. **The last good list.** The relay keeps the last good `tools/list` of
   each backend (endpoint and credential) in memory. It serves it on a
   thrown error, a 5xx or a 429. A 4xx is never masked (`server/connector-tools-list.ts:1-97`).
   Only when that cache is empty does the bridge use the four meta tools.
   Since v0.1.192 the cache holds at most 128 backends and 16 pages of
   each backend. The oldest backend goes first. Past 16 pages, the first
   pages stay and a later page is not kept
   (`b73c43d5e:server/connector-tools-list.ts:37-44`, `:94-95`) (changed
   in v0.1.192).

### 3.6 A bot asks for an app: the connector card

1. The model calls `COMPOSIO_MANAGE_CONNECTIONS` with `toolkits`. Each item
   is a slug, or `{toolkit|name, action, alias|account, auth_config_id}`.
   Only the actions `add`, `connect` and `initiate` count. The bridge
   lower-cases the slugs and removes duplicates of (slug, alias)
   (`server/connector-proxy.ts:167-208`).
2. A bad auth config id gives an error with no card: "auth_config_id must be
   a Composio auth config id (ac_ and then letters or digits)…"
   (`:149-150`, `:348-351`).
3. The bridge sends `POST /api/internal/connectors/request` with
   `{botId, threadId, items, resumeKey: randomUUID()}` and 30 s
   (`:211-222`). A `find` string goes to `/api/internal/connectors/find`
   instead (`:225-235`).
4. The server (`server/host/connector-cards.ts:27-88`) checks, in order:
   1. the thread belongs to the bot, else 403.
   2. the `resumeKey` matches `^[\w-]{8,100}$`, else 400.
   3. 1 to 12 items, else 400 "one to twelve valid connection requests are
      required".
   4. the mode is configured and `bot.composio !== false`, else 409.
   5. with `connectorScopes`, each slug is in `apps`. Else it writes an
      `auto-denied` decision and answers 403 "<bot> has not been given access
      to <slug>; allow it under the bot's Access settings first".
   6. the managed policy and the Team Cloud owner rule, else 409.
5. It reads the status of the apps. A failure counts as `{}` (`:49`). An app
   that is connected, with no alias, gets a card with status `connected` and
   a note that tells the model how to add another account (`:67-72`).
6. **No second card.** A request with the same `resumeKey`, slug and alias
   reuses the card of the thread (`:56-64`).
7. The card is a message of kind `connector` with
   `{slug, label, description, status, resumeKey, alias?}` (`:76-82`).
8. The bridge tells the model one of two things (`:352-361`):
   - "…showed the user a secure connection card for X. End this turn now. The
     app will continue the task automatically after the connection
     finishes."
   - or, when nothing needs a sign-in: "…already connected; no sign-in
     started. Do not end this turn: carry on now."
9. **The card routes** are
   `/api/bots/{bot}/connector-cards/{msg}/(authorize|status|resume|dismiss)`.
   "The browser auth URL goes only to this local UI and is never stored in
   the transcript." (`server/index.ts:14773-14832`):
   - **authorize** needs the admin scope: "Members reach authorize for an
     MCP server's Sign in card; connecting an app stays an admin's"
     (`:14786-14787`). It sets the card to `authorizing`, then calls
     `authorizeService`. On an error, the card becomes `failed` with the
     error cut to 180 characters (`:14788-14799`).
   - **status** reads the app. With an alias, only the account with that
     alias counts: "A different active account must never complete a
     second-account card; missing alias metadata stays pending."
     (`:14801-14812`). `failed|expired|revoked|error` gives `failed` with
     "Connection <STATUS>".
   - When connected, the server resumes the parked turn only when every card
     with the same `resumeKey` is connected and not dismissed. The text is
     fixed: "<product> connection update: the user securely connected
     <labels>. Continue the task that paused for this connection. Do not ask
     them to connect it again." (`:1897-1898`, `:11344-11354`).
   - A connected status also settles the older open cards of the same app
     and account in the last week, and, since a commit after v0.1.198, the
     routine questions that name the app (changed after v0.1.198: see the
     section "Changes up to `741b0e8684` (after v0.1.198)", point 2).
   - **resume** answers 409 "finish connecting every requested app first"
     until all cards are done (`:14821-14825`).
   - **dismiss** marks the card `dismissed` and releases the wait with "The
     connection request was dismissed" (`:14827-14830`).

### 3.7 Sign-in, more than one account, and recovery

1. **The start of a sign-in** (`authorizeService`, `server/composio.ts:834-889`):
   1. It normalizes the alias: 1 to 64 printable characters
      (`:77-83`, `:201-210`). It maps the old slug `x` to `twitter`
      (`server/composio-project.ts:44-48`).
   2. It forgets the caches before it starts (`:840`).
   3. **Managed:** `POST /v1/connectors/{toolkit}/authorize` with
      `{alias?}` (`:841-851`).
   4. **Project key:** it gets the Session for the toolkit, lists the
      user's accounts for the toolkit (a failure counts as none) and plans
      the link (`:852-861`).
   5. It sends `POST /tool_router/session/{id}/link` with `{toolkit, alias?}`,
      30 s (`:863-871`).
   6. An error that matches `/does not manage auth|auth[_ ]?config/i` makes
      it read the configs again, rebuild the Session and try the link one
      more time (`:217`, `:872-886`).
   7. The address must be HTTPS on `composio.dev` or a subdomain
      (`trustedAuthUrl`, `:192-199`, `:887-888`).
2. **The plan** (`planAccountLink`, `shared/connector-account-link.ts:20-37`).
   A "usable" account is `active`, `initiated`, `initializing` or `pending`.
   An account "may be active" when it has no id, no status, or `active`.
   1. The same alias on an account that may be active gives 409 `Account
      alias "<a>" is already in use for <toolkit>`.
   2. The same alias on accounts that are not active puts them in `replace`.
      The server deletes them with `revoke_on_delete=true` before the link
      (`server/composio.ts:861`). This is the fix of v0.1.54 ("recover
      pending sign-ins without duplicate accounts").
   3. 10 or more usable accounts (not counting `replace`) give 409
      "<toolkit> already has the maximum of 10 accounts".
   4. With an alias, or with no accounts yet, the link goes ahead.
   5. Accounts exist, one may be active, and no alias: 400 "Add an account
      alias so the existing connection is not replaced".
   6. Else (only dead or pending accounts, no alias): a new alias
      `omb-retry-<uuid>`. Nothing is deleted (`server/composio.test.ts:1297-1325`).
      A pending account counts toward the cap until Composio marks it
      `EXPIRED`, "shortly after its link lapses"
      (`src/components/ConnectorCard.tsx:18`). `EXPIRED` is not usable
      (`shared/connector-account-link.ts:14`). The dead account then stays
      in the list until the person disconnects it
      (`src/components/AppTile.tsx:89-99`).
   The broker runs the same function (`cloudflare/composio-broker/src/index.ts:715-721`).
   On the broker, a failed account list counts as no accounts (`:712-713`).
   The broker reads the Session first and then lists the accounts of the
   user of that Session. The Session read can move the installation to
   another user (`b73c43d5e:cloudflare/composio-broker/src/index.ts:712-714`,
   `:404-406`). The local server lists the accounts of the user of its
   Session too (`server/composio.ts:857-860` at `b73c43d5e`) (changed in
   v0.1.192: the section "Changes up to `b73c43d5e` (v0.1.192)" has the
   fault that the range added and removed).
3. **Links last 10 minutes** in Composio (`src/lib/connector-oauth.ts:8-9`).
   The UI keeps a pending link in memory only, with its `createdAt`. It
   reuses the link for 10 minutes and does not renew the clock (`:11-13`,
   `src/components/ConnectorCard.tsx:96-97`). After that, a new authorize
   runs.
4. **The tab.** The UI opens a blank tab in the click, before the request,
   so the browser does not block it. It sets `opener = null`. In the
   desktop app it opens the system browser instead
   (`src/lib/connector-oauth.ts:15-55`).
5. **The card watches the status** every 4 s for 12 minutes (10 minutes of
   link and 2 minutes for Composio to mark the account `EXPIRED`), and on
   window focus (`src/components/ConnectorCard.tsx:17-19`, `:56-83`). There is
   no callback from Composio to the server.
6. **The Apps page** polls `GET /api/connectors?services=<slug>` every 5 s,
   24 times (2 minutes) (`src/lib/connector-poll.ts:4-5`). Only a new, or
   newly active, account counts as "connected". Each such read on the
   server also settles older open cards, and since a commit after v0.1.198
   it can settle routine questions (changed after v0.1.198: see the
   section "Changes up to `741b0e8684` (after v0.1.198)", point 2).
7. **Reconnect** on the Apps page deletes the old account first, then
   authorizes under its alias (`src/components/PluginsPanel.tsx:349-352`,
   `scripts/verify-connected-apps.ts:215-230`). If the authorize then fails,
   the old account is already gone.
8. **The first account and the label.** The plan allows no label when the
   app has no accounts (`shared/connector-account-link.ts:34`). The Apps tile
   still opens the label form for every new account and refuses an empty
   label (`src/components/AppTile.tsx:148-152`, `:263-274`). A connector card
   asks for a label only after the server refuses (section 5.2).
9. **A signed-out app.** A failed result that matches `USER_NOT_LOGGED_IN`,
   `401`, "no connected account", `invalid_grant` and similar words gets a
   second text. It tells the model to call `COMPOSIO_MANAGE_CONNECTIONS`,
   end the turn, or ask the person to choose Reconnect, and not to retry
   (`server/connector-signed-out-hint.ts:6-15`).
10. **A missing OAuth permission** (`ACCESS_TOKEN_SCOPE_INSUFFICIENT`) gets
    a note. For Gmail settings it names the scope (`gmail.settings.basic` or
    `gmail.settings.sharing`) and says "Reconnecting will not add it". The
    fix is the person's own auth config (`server/connector-scope-hint.ts:1-47`).
    Only failed calls get the note.
11. **A wrong account.** A GitHub "not accessible by integration" or a
    Composio "multiple … accounts connected" error gets a note that names the
    other active accounts and asks the model to try one of them once
    (`server/connector-account-hint.ts:1-90`).
12. **Remove.**
    - `DELETE /api/connectors/{slug}/accounts/{id}` deletes one account. In
      the project-key mode it checks that the account is this user's and this
      app's (`server/composio.ts:783-808`).
    - `DELETE /api/connectors/{slug}` deletes, in the project-key mode, only
      the account that the Session selected (`:767-779`).
    - Composio deletes with `revoke_on_delete=true`, 30 s
      (`server/composio-project.ts:342-347`), so the provider grant ends too.
    - Since v0.1.193, for a foreign user, both routes delete nothing in
      Composio. The server leaves the accounts out of this computer's
      Session and inventory and answers `{removed, kept: true}`
      (`eb9059671:server/composio.ts:795`, `:804-822`, `:847`) (changed in
      v0.1.193).

### 3.8 The named mail and calendar tools

1. The bridge defines nine tools itself (`server/connector-app-tools.ts:45-176`).
   Each one is one Composio tool run through `COMPOSIO_MULTI_EXECUTE_TOOL`,
   "so the relay judges it exactly as that tool: its grant, the bot's read or
   write scope, approval cards" (`:1-3`):

   | Tool | Composio tool | Defaults and limits |
   |---|---|---|
   | `gmail.search_emails` | `GMAIL_FETCH_EMAILS` | `user_id: "me"`, `max_results` 10, at most 50, no payload |
   | `gmail.read_email` | `GMAIL_FETCH_MESSAGE_BY_MESSAGE_ID` | `format: "full"` |
   | `gmail.read_email_thread` | `GMAIL_FETCH_MESSAGE_BY_THREAD_ID` | |
   | `gmail.create_draft` | `GMAIL_CREATE_EMAIL_DRAFT` | first address is `recipient_email`, the rest `extra_recipients`. Needs only `to` and `body`. A reply gives `thread_id` and no subject (`238f2c67e:server/connector-app-tools.ts:79`, `:86-92`) (changed in v0.1.187) |
   | `gmail.list_drafts` | `GMAIL_LIST_DRAFTS` | 20, at most 100 |
   | `gmail.read_draft` | `GMAIL_GET_DRAFT` | |
   | `gmail.update_draft` | `GMAIL_UPDATE_DRAFT` | "Never create a replacement if this fails." |
   | `gmail.send_email` | `GMAIL_SEND_EMAIL` | "Only use when the person explicitly asks to send" |
   | `googlecalendar.list_events` | `GOOGLECALENDAR_EVENTS_LIST` | `calendarId` "primary", `timeMin` now, 50, at most 250 |
   | `googlecalendar.list_calendars` | `GOOGLECALENDAR_LIST_CALENDARS` | |

2. Each tool takes an optional `account`: "Connected account id to use.
   Needed when this bot may use only certain accounts of the app." The
   bridge puts it beside `tool_slug`, not in the arguments (`:15-16`, `:229`).
3. A bot gets a tool only when the app is connected, the grant allows the
   Composio tool, and the scope allows it (`appToolsFor`, `:197-208`). A
   read-only bot never sees `create_draft`, `update_draft` or `send_email`.
   A draft counts as a write.
4. The answer is only the data of the inner tool. A refusal or an error of
   the relay comes back unchanged (`:233-242`).
5. **The Email app is a different thing.** It is a built-in IMAP and SMTP
   mailbox with a password, slug `email`, tools `mcp__email__EMAIL_*`
   (`server/email/host.ts:1-3`, `packages/phone-protocol/src/email.ts:5-12`).
   It is not a Composio app, but it follows the same grant records: it is off
   when `composio === false`, or when `connectorScopes` or `connectorTools`
   exist and do not name `email` (`54a74441f:server/email/host.ts:55-73`).
   It has two write tools: `EMAIL_SEND_MESSAGE` and `EMAIL_SAVE_DRAFT`. A
   draft goes by IMAP into the Drafts folder and needs no outgoing server.
   Since v0.1.194 a third write tool, `EMAIL_MOVE_MESSAGES`, moves 1 to 50
   messages to another folder, or to the trash, junk or archive folder
   (`26a102f16:server/email/tools.ts:41-44`) (changed in v0.1.194). The
   section "Changes up to `26a102f16` (v0.1.195)" has the details.
   Both tools attach the bot's own files by path, by the source rule of
   `attach_file`, at most 10 files and 25 MiB together
   (`54a74441f:server/email/client.ts:416-417`, `:470-500`,
   `54a74441f:server/bot-attachment.ts:179-187`) (changed in v0.1.190).
   The section "Changes up to `54a74441f` (v0.1.190)" has the details.
6. **Server reads without a turn** (`server/connected-reads.ts`) read Google
   Calendar, Gmail and Outlook for the brief and other checks. They also run
   through `COMPOSIO_MULTI_EXECUTE_TOOL` (`:70-85`, `:520-523`). Limits:
   60 s for each read (`:403`), 20 calendar pages (`:79`). "A 50-email page
   is past the connected-apps service's size limit", so a Gmail page starts
   at 20 and halves down to 5 (`:466-470`). An answer of an unknown shape is
   an error, never an empty list (`:3-4`). With several accounts, Composio
   refuses a read that names none, so one read pins one account for all its
   pages (`:424-428`, `:472-473`). A mail header also keeps `unread` when the
   app says it (`238f2c67e:server/connected-reads.ts:44-45`, `:263-266`,
   `:349`) (changed in v0.1.187). A failed answer of the tool is a typed
   error since v0.1.194 (changed in v0.1.194: see the section "Changes up
   to `68e42e6e61` (v0.1.198), batch 23", point 3).

### 3.9 The relay: the check of each call

`POST /api/internal/connectors/mcp` (`server/index.ts:14144-14314`). The
relay is no longer the only caller of these checks. The connector gate of a
bot page runs the same grant checks outside a turn
(`238f2c67e:server/connector-gate.ts:211-222`) (changed in v0.1.184). The
section "Changes up to `238f2c67e` (v0.1.187)" describes it. The relay
checks run in this order:

1. The capability is of kind `connectors`, and its ids match the query
   (`:12750-12769`).
2. The server reads the bot again. `composio === false`, or a mode that is
   not configured, gives 403 "connected apps are not enabled for this bot"
   (`:14146-14150`). The bridge reads this 403 as a refusal and lists no
   tools.
3. **The acting person.** A member's own bridge works only in a turn that
   still acts for that member (`teamConnections.relayActor`,
   `server/host/team-connections-host.ts:298-306`). A person's app never
   goes through the team bridge, and the reverse (`:308-333`).
4. **The shape.** `connectorCallFromFrame` reads the frame
   (`server/connector-verdict.ts:85-138`). A `COMPOSIO_MULTI_EXECUTE_TOOL`
   gives its inner tools. Other `COMPOSIO_*` tools and the
   `*_MANAGE_CONNECTIONS` and `*_WAIT_FOR_CONNECTIONS` tools pass through. A
   shape it cannot read is denied when the bot has a grants record: "this bot
   may call exactly these tools" must hold "even against a model that
   garbles the protocol" (`:1-3`).
5. **Exact tool grants.** The server reads the real connected slugs, then
   runs `evaluateConnectorTools(names, connectorTools, slugs)`
   (`server/connector-verdict.ts:140-164`, `server/index.ts:14175-14217`):
   - no record: allowed, `legacy: true`.
   - a record, even empty: only the named apps and tools.
   - each denial is logged with "tool name does not name a service", "tool
     is not in this service's grant" or "service is not granted".
   - the refusal text never lists other tools: "Never lists what the bot
     could have called instead: enumerating adjacent grants teaches the
     model to probe" (`:166-176`).
6. **The read-and-draft fence** of an unattended routine: only Gmail,
   Outlook and Calendar reads, plus one reply draft for each thread, with no
   `cc` or `bcc` (`server/read-and-draft.ts:44-80`, `server/index.ts:14236`).
7. The managed policy and the team person-app rule (`server/index.ts:14237`).
8. **Scopes.** `connectorAccessDecision(connectorScopes, calls, slugs)`
   (`packages/phone-protocol/src/connector-scopes.ts:94-110`):
   - no scopes: allowed.
   - the first refusal wins, so "a batch that mixes an allowed read with a
     forbidden write is refused whole rather than half-run".
   - `COMPOSIO_PROXY_EXECUTE` is always refused for a scoped bot.
   - an app not in `apps` gives reason `app`.
   - a write in a "read" app gives reason `write`.
   - in an app with an account limit, a call must name an allowed account id.
     None, an alias or another id gives reason `account`, "so the backend
     never picks".
   The refusal texts tell the model to ask the person to change "the bot's
   Access settings" (`server/connector-verdict.ts:188-197`).
9. **The app sandbox.** `COMPOSIO_PROXY_EXECUTE` is refused when the bot has
   grants and the sandbox is not open. The sandbox is open only at Full
   access, by a direct call, for a bot with no scopes (`server/connector-verdict.ts:7-40`,
   `server/index.ts:14251-14252`).
10. **Files.** The server reads the local files that the call names and
    lists them on the card. It uploads them only after the last check
    (`server/index.ts:14253-14254`, `:14301`). The rules:
    - A file must be in the bot folder, the VM folder, or be an exact
      attachment of this conversation. Hidden folders and the data folder of
      the app are refused. At most 10 files for each call
      (`docs/composio.md:151-157`).
    - The upload link comes from `POST {api}/files/upload/request` (project
      key) or `POST {broker}/v1/files/upload`, 30 s
      (`server/composio-files.ts:49-71`).
    - The bytes go only over HTTPS to `*.composio.dev`, AWS S3 or Cloudflare
      R2 hosts, with no user, password or port (`shared/composio-storage.ts:7-26`).
11. **Sends.** `outboundCallsIn` finds the send tools. The name rule also
    reads the flat ACP form `mcp_<server>_<tool>`
    (`238f2c67e:packages/phone-protocol/src/outbound.ts:70-78`) (changed in
    v0.1.186). `outboundHold.hold` decides between no card and the card
    (`server/index.ts:14224-14263`):
    - `fullAccess` is true when the turn's level is "full", also a room
      turn at a Chief's level (`:14237-14240`).
    - at Full access, a bot with no send rule of its own sends with no card
      (`server/outbound-hold.ts:33-34`).
    - a rule "allow" ("Send without asking") sends with no card. An opaque
      code call goes out under "allow" only at Full access (`:35-36`).
    - else the "Send on your behalf?" card waits up to 9 minutes (`:13`,
      `:52-109`). The card lists the files to upload before the arguments,
      and cuts the arguments at 400 characters (`server/outbound-requests.ts:76-89`).
    - there is no daily cap. A search of the server found no send counter.
      The only daily counter is for images (`server/image-daily-cap.ts:16-24`).
12. **Just before dispatch**, `beforeSend` checks everything again against
    the bot as it is now (`server/index.ts:14270-14306`):
    - apps turned off: "Connected apps were disabled while this call waited.".
    - grants or scopes changed: "This bot's connected-app permissions
      changed. The call was not run.".
    - the Gmail draft reservations of the turn.
    - `outboundHold.beforeDispatch`: a changed send rule gives "The outbound
      policy changed. Ask for approval again before sending."
      (`server/outbound-hold.ts:110-117`).
    Then the server uploads the files and sends the call.
13. **The answer.** The server records the app health
    (`connectionHealth.appCall`). It adds the scope hint, the missing-file
    hint and the account hint. In a confined routine thread it wraps each
    text as records from "a connected app", so it never reads as an
    instruction (`server/index.ts:14307-14313`, `server/read-and-draft.ts:99-129`).
14. Every allow and every deny of steps 4, 5 and 8 is a decision row with
    source `connector-scope` (`server/index.ts:14157-14216`, `:14245-14248`).
    "An app this bot may not touch is refused outright, never turned into a
    question for the person." (`:14232`). Only a send can ask.

**The Email app send is on another path.** The Claude driver pre-allows only
the four Email read tools. "A send asks as any tool of a person's own server
does" (`54a74441f:server/drivers/claude.ts:988`; `:1053` at `96ff84455`).
That ask goes to `autoVerdict`. At Full access, `autoVerdict` approves every
tool before the outbound guard (`54a74441f:server/auto-approve.ts:117`,
`:119`). The bot's send rule (`bot.outbound`) is read only in
`server/outbound-hold.ts` (`54a74441f:server/outbound-hold.ts:54`, `:110`)
(changed: the connector gate of a bot page reads it too, since v0.1.184.
The Email app path reads neither. See the section "Changes up to
`3597bf62b6`", point 11).
So "Ask every time" does not hold an Email app send at Full access. Since
v0.1.190, that send can carry the bot's own files, and no card or row lists
them. The new `EMAIL_SAVE_DRAFT` asks in the same way. It is not an outbound
tool, so below Full access a saved "Always allow" approves it
(`54a74441f:packages/phone-protocol/src/outbound.ts:126`,
`54a74441f:server/auto-approve.ts:121`) (changed in v0.1.190). The move
tool `EMAIL_MOVE_MESSAGES` of v0.1.194 asks in the same way. It is not an
outbound tool either, so it runs with no ask at Full access, and a saved
"Always allow" approves it below Full access
(`26a102f16:server/drivers/claude.ts:777`,
`26a102f16:server/auto-approve.ts:117`, `:121`) (changed in v0.1.194).

### 3.10 Grants: how a person sets them

1. **The switch** `composio` on the bot. Turning it off is always possible.
   Turning it on needs a configured mode and an engine with `composioMcp` or
   `emailMcp` (`src/components/bot-settings/AccessSection.tsx:716-726`,
   `src/components/bot-settings/useBotSettingsDerived.ts:76-80`).
2. **App scopes** (`ConnectorScopesControl`, `AccessSection.tsx:858-920`):
   1. "Limit this bot to specific apps" on writes `{apps: {}}`, so all apps
      are off. Off writes `null`, so every app is on again (`:894`).
   2. Each app has Off, Read ("Search, fetch, and list only.") and Read &
      write ("Tool grants and sending limits still apply.") (`:900-903`).
      Off deletes `apps[slug]` and `accounts[slug]` (`:871-880`).
   3. **"Accounts this bot may use"** shows for an app that is on and has two
      or more accounts, or has a limit already (`:905-916`). One checkbox for
      each account, labelled with its alias or its id.
      - With no limit, every account is allowed, also later ones.
      - After one change, the ticked ids are a fixed limit. A later account
        is off until ticked.
      - Ids that are no longer connected are dropped.
      - The last ticked box is disabled, so the list is never empty
        (`:881-888`, `:912`).
      - No control clears a limit back to "every account", except Off.
3. **Exact tools** (`ConnectorToolsGrants`, `AccessSection.tsx:242-480`):
   - The list comes from `GET /api/connectors/tools`, cached 60 s in the
     client (`:207-231`). The server hides the meta tools and
     `*_MANAGE_CONNECTIONS` and `*_WAIT_FOR_CONNECTIONS`, and cuts a
     description to 240 characters (`server/composio.ts:608-622`). An entry
     has `readOnly: true` when the tool's annotations say `readOnlyHint` and
     not `destructiveHint` (`238f2c67e:server/composio.ts:623-626`) (changed
     in v0.1.184).
   - "All tools" stores `{tools: "*"}`. A list stores the names. Unticking the
     last tool removes the app from the record, which means no tools for it
     (`:292-310`).
   - The first restriction of one app puts `"*"` on every other known app, so
     the others are not emptied (`src/lib/connector-grants.ts:77-94`). Four
     old strings of a warning dialog for that case are still in `en.json`
     (`:6898-6901`) and no code uses them.
   - **Verb chips** "Read · n", "Draft · n", "Send · n", "Modify · n" and
     "Delete · n" add every tool of that class to the list
     (`AccessSection.tsx:414-432`). The class is not stored: "Preset hints,
     not a security boundary: the grant always stores the expanded explicit
     list." (`src/lib/connector-grants.ts:3-4`). The classifier checks
     delete, then modify, send, draft and read, and the first word found
     anywhere in the name wins (`:6-22`).
   - A record that this version cannot read shows "Custom grant" and is never
     rewritten (`:24`, `:83`, `AccessSection.tsx:366-369`).
4. **The server side** of `PATCH /api/bots/:id`:
   - `connectorTools`: `null` clears it. Else `parseConnectorTools` checks
     at most 64 apps, at most 500 tools for each, and the name patterns
     (`server/connector-tools.ts:1-48`). Then `validateConnectorGrants`
     refuses tools of another app, apps that are not connected, and tools
     that a complete and fresh catalog does not have. "An unreachable
     backend never blocks the patch: the call-time check stays the
     authority." (`server/routes/bot-patch.ts:335-347`,
     `server/composio.ts:483-513`).
   - `connectorScopes`: `normalizeConnectorScopes`, else 400. A limit of
     accounts for an app that is not in `apps` is dropped
     (`packages/phone-protocol/src/connector-scopes.ts:53-77`).
   - `grantScopedApps`: an app that the scopes turn on, but that a
     `connectorTools` record leaves out, gets `{tools: "*"}`. It runs at load
     and on each patch of the scopes (`:125-134`, `server/store.ts:318`,
     `:1486`).
5. **A new app goes to the bots** (`src/components/AppGrantPrompt.tsx:118-134`).
   When an owner or an admin connects an app for the first time:
   - each eligible bot with the app off is switched on (at "write"), unless
     its `composio` is `false`. The bot from which the person started the
     connection is switched on in all cases.
   - a managed allow list can stop this (`:124`).
   - a toast says "Your bots can now use {app}." with "Change". "Change" opens
     "Which bots can use {app}?" (`:147-232`).
6. **A bot that a Chief makes** copies the Chief's `composio`,
   `connectorTools`, `connectorScopes` and `mcpServers` only with the same
   owner and the same audience. Else it starts with `composio: false` and
   `connectorTools: {}` (`server/inherited-apps.ts:15-31`). Since
   v0.1.193 "the same audience" is the same set of people, and a
   department's people count on a Team Cloud
   (`eb9059671:server/inherited-apps.ts:24-27`) (changed in v0.1.193). An imported bot
   and a restored bot also start with apps off (`docs/composio.md:248`).

### 3.11 The catalog of apps

1. `listToolkits(cfg)` (`server/composio.ts:918-937`):
   - project key: `GET {base}/toolkits?limit=500&sort_by=usage`, 15 s.
   - managed: `GET /v1/catalog`, 15 s.
   - neither, or no answer: 24 curated cards (`:891-916`).
2. `catalogFor` (`server/composio-catalog.ts`):
   - fresh for 10 minutes. A reader gets the held copy at once, and one walk
     runs behind it. Only the first read waits (`:66`, `:311-319`).
   - a walk reads up to 100 pages. It stops on `end`, `total-reached`,
     `page-stuck`, `cursor-repeated`, `http-error`, `bad-page` or `limit`
     (`:24-31`, `:176-261`).
   - a failed or shorter walk never replaces a whole or longer list. It backs
     off 30 s, 60 s, 2 min, 5 min, 10 min (`:70-71`, `:280-286`).
   - the newest list is saved in `<data>/connector-catalog.json`, mode
     `0600`, keyed by a SHA-256 of the backend, "without holding its
     credential" (`:83-105`, `:146-150`). After a restart the page answers
     from the file. A file that cannot be read only gives a warning, and the
     next good walk writes it (`:119-144`).
   - up to 4 backends are held in memory (`:67`).
3. `GET /api/connectors/catalog` answers `{configured, mode, setup, source,
   cards, pagination}`. `setup` is `"ready"`, `"needs-setup"` or
   `"service-unavailable"`. Only a host that comes with the managed service
   calls a missing service an outage (`server/routes/connectors-listing.ts:18-29`,
   `server/composio.ts:164-173`).
4. A changed catalog is broadcast as `{kind: "apps-catalog"}` to admins only
   (`server/index.ts:12044`).

### 3.12 One person's apps on two machines, and a team

1. **Desktop and own Cloud** (`server/composio-share.ts`):
   - managed: the desktop asks the broker for a one-time code
     (`POST /v1/installation/share {for: <installationId>}`). The Cloud
     redeems it (`POST /v1/installation/adopt {code}`) and then acts as the
     same Composio user. A Cloud that has its own active accounts gets 409
     `has_connections` and keeps them (`:88-104`,
     `cloudflare/composio-broker/README.md:50-51`, `:58-68`).
   - project key: the desktop sends `{apiKey, userId}` to the Cloud, which
     saves them (`server/cloud-connections.ts:226-229`,
     `server/composio-share.ts:108-121`). The key leaves the computer by
     design, only toward the person's own Cloud.
   - two servers reach the same apps exactly when their `account` digest is
     equal. The raw user id is never sent (`server/composio-share.ts:13-28`,
     `:79-84`).
2. **A Team Cloud** (`server/team-connections.ts`):
   - each app has a scope: `team` (default, one connection for all) or
     `person` (each member connects their own, used only in their own
     private chats). The file is `team-connection-scopes.json` (`:1-3`,
     `:27`, `:35-39`).
   - a member's own installation and token are in
     `people-connections/apps.json`, folder `0700`, file `0600`, no backup
     (`:9`, `:81-85`, `:157-167`). With a team project key, each member is a
     Composio user `omb_member_<32 hex>` from the team id and a hash of the
     person (`:119-124`).
   - a tool call goes to the member's account by the tool prefix, longest
     match first (`GMAIL_SEND_EMAIL` → `gmail`) (`:68-75`).
   - the member routes `/api/team/my-connections…` act only on the session's
     own person and never answer with a key, a token or an address path
     (`server/routes/team-connections.ts:11`, `:73-133`).
   - registration is single-flight for each person, so two clicks do not
     make two installations (`server/team-connections.ts:276-293`).
   - since v0.1.195 an app or MCP server that nobody connected for the team
     becomes `person` at its first connection, and Settings → Apps connects
     an admin's own app. Role tiers from the admin portal limit the apps,
     engines and models of a member. The section "Changes up to
     `26a102f16` (v0.1.195)" has the details (changed in v0.1.195).
3. **Erase an installation:** `DELETE {broker}/v1/installation`, up to 40
   calls of 120 s. 202 means "call again". 200 or 401 means erased. Any other
   error keeps the token so that the call can run again
   (`server/composio-broker-access.ts:64-90`).

### 3.13 Who may do what

- `/api/connectors*` needs the admin scope. A path that no client rule names
  needs admin by default (`server/request-auth.ts:312-313`, `:533-540`).
- A member (client scope) may reach only the card routes `status`, `resume`,
  `dismiss` and `authorize` (`:412-415`). Since v0.1.195, on a Team Cloud,
  the admin routes act on the admin's own installation for a `person` app
  (`26a102f16:server/routes/settings-own-apps.ts:20`) (changed in
  v0.1.195). The authorize route then refuses an
  app to a member (section 3.6).
- A member who can edit a bot may change `composio`, `connectorTools` and
  `connectorScopes` (`server/request-auth.ts:580-585`).
- A wider `connectorScopes` counts as "loosened". From a bare loopback caller
  (not the desktop, no browser origin) it is refused with 409 while any bot
  is busy (`server/routes/bot-patch.ts:621-657`). A wider `connectorTools` or
  `composio: true` does not count as loosened (`:621-648`).

## 4. The data

### 4.1 The bot record (`<data>/bots.json`)

| Field | Type | Meaning |
|---|---|---|
| `composio` | `boolean?` | `false` turns all connected apps, and the Email app, off for this bot. Absent means on |
| `connectorTools` | `Record<slug, {tools: "*" \| string[]}>?` | Exact tool grants. Absent: every tool of every app (legacy). `{}`: no tools. An app that is not in the record: no tools of that app (`src/lib/connector-grants.ts:51-61`) |
| `connectorScopes` | `{apps: Record<slug, "read" \| "write">, accounts?: Record<slug, string[]>}?` | Absent: every app, read and write. Present: an app that is not in `apps` is off. `accounts[slug]` is the list of allowed account ids. An app with no entry allows every account (`packages/phone-protocol/src/connector-scopes.ts:1-4`, `:15-22`) |
| `outbound` | `{policy: "ask" \| "allow"}?` | "Sending on your behalf". Absent: "allow" at Full access, "ask" below (`packages/phone-protocol/src/outbound.ts:8-11`, `:117-120`) |

Patterns (`packages/phone-protocol/src/wire.ts:249-256`,
`packages/phone-protocol/src/connector-scopes.ts:24-25`):

- grant slug: `^(?!__proto__$)[a-z0-9_][a-z0-9_-]{0,80}$`.
- scope slug: the same, but at most 64 characters.
- tool name: `^(?:[A-Z][A-Z0-9_]{0,127}|_[A-Z0-9][A-Z0-9_]{0,126})$`.
- account id in a scope: `^[A-Za-z0-9][A-Za-z0-9_.:-]{0,127}$`.

Limits: 64 apps, 500 tools for each app (`server/connector-tools.ts:4-5`).

At load, each bot runs three migrations, and a change saves `bots.json`
again: `dropRetiredApps` (today only `highlevel`), `grantScopedApps` and
`trimOutboundPolicy` (`server/store.ts:318`, `server/retired-apps.ts:10-25`).

### 4.2 The settings and the secret stores

| Place | Content | Mode |
|---|---|---|
| `config.json` → `composio` | `{apiKey?, userId?, sessionId?}`. On the desktop `apiKey` is `""` (`server/config.ts:344-345`, `server/routes/config.ts:574-595`). Since v0.1.198 also `personal: {orgId?, orgName?, projectId?}` for a personal key, with no secret (`68e42e6e61:server/config.ts:327-328`) (changed in v0.1.198) | `0600`, backed up before each write. Never saved over an unreadable or invalid file (`server/config.ts:883-885`, `:989-990`) |
| Desktop `credentials.bin` | `composioApiKey`, `composioBrokerToken`, `composioInstallationId`, encrypted with `safeStorage` (`electron/main.mjs:364`, `:385-398`) | OS keychain key. A reset renames it to `.unreadable-<ms>` |
| `<data>/connected-apps-installation.json` | `{version: 1, brokerUrl, installationId, token}` of a Cloud home (`server/cloud-connected-apps.ts:26-32`) | `0600`, no backup |
| `<data>/composio-auth-configs.json` | `{version: 1, projects: {<sha256 of key>: {<toolkit>: "ac_…"}}}` (`server/composio-project.ts:224-230`) | `0600`, folder `0700` |
| `<data>/composio-users.json` (new in v0.1.193) | Since v0.1.198 each project also has `chosen?`, the user that the person picked (`68e42e6e61:server/composio-user-choice.ts:32-33`). `{version: 1, projects: {<sha256 fingerprint>: {previous?, excluded: {<user>: {<toolkit>: {accounts, keep}}}, sessions: {<id>: <signature>}}}}` (`eb9059671:server/composio-user-choice.ts:23-33`) | `0600`, folder `0700`. A failed read gives `{}`, and the next write writes over the file (`:36-52`) |
| `<data>/connector-catalog.json` | `{version: 1, key: <sha256 of backend>, at, cards, pagination}` (`server/composio-catalog.ts:83-105`) | `0600` |
| `<data>/team-connection-scopes.json` | `{v: 1, apps: {slug: "person"}, mcp: {name: "person"}}` (`server/team-connections.ts:35-39`). Since v0.1.195 also `team: {apps: {slug: "team"}, mcp: {name: "team"}}` for an admin's choice (`26a102f16:server/team-connections.ts:42-46`) (changed in v0.1.195) | backed up, no secret. A failed read gives empty data, and the first start on a team writes the file again (`26a102f16:server/team-connections.ts:54-76`) |
| `<data>/people-connections/apps.json` | `{v: 1, brokerUrl, people: {<person>: {email, installationId, token}}}` (`:81-85`) | `0600`, folder `0700`, no backup |
| `<data>/people-connections/project-apps.json` | `{v: 1, keyMark, people: {<person>: {email, userId, sessionId?, again?}}, removals}`. `keyMark` is 16 hex of a SHA-256 of the key (`:93-100`, `:117`) | no secret |
| Client `localStorage` `omb-connected-apps` | `{at, services}` with only `connected`, `pending`, `status` and `accounts[{id, alias, status}]` (`src/lib/connected-apps-cache.ts:1-81`) | for the view only |

Environment variables: `OMB_COMPOSIO_WEB` (new in v0.1.198: the page of
Sign in with Composio, default `https://dashboard.composio.dev/`, server
only, `68e42e6e61:server/composio-sign-in.ts:11`), `COMPOSIO_API_KEY`, `OMB_COMPOSIO_API` (the API base,
default `https://backend.composio.dev/api/v3.1`), `OMB_COMPOSIO_TOOLKITS_API`,
`OMB_COMPOSIO_BROKER_URL`, `OMB_COMPOSIO_BROKER_TOKEN`,
`OMB_COMPOSIO_BROKER`, `OMB_CREDENTIAL_STORE`,
`OMB_CLOUD_CONNECTED_APPS_GRANT`, and the bridge variables of section 3.4.

### 4.3 In memory only

| What | Where | Lost at a restart |
|---|---|---|
| The service slugs (60 s, stale to 5 min) | `server/composio.ts:600-606` | yes |
| The shared inventory (20 s) | `server/composio-inventory-cache.ts:15-18` | yes |
| The last good `tools/list` of each backend, at most 128 backends and 16 pages each (changed in v0.1.192) | `server/connector-tools-list.ts:37` (`:37-44` at `b73c43d5e`) | yes |
| The auth config lists (60 s) | `server/composio-project.ts:145-147` | yes |
| The `mcp-session-id` of each backend (LRU 512) | `server/composio.ts:114-125` | yes |
| The held send cards (`OutboundRequestService`) | `server/outbound-requests.ts:22` | yes. A card that waits cannot settle after a restart |
| The pending sign-in links | `src/components/ConnectorCard.tsx:28`, `src/components/PluginsPanel.tsx:130` | yes, and also at a reload |
| The client inventory (30 s) | `src/lib/connected-apps.ts:13` | yes |

### 4.4 Wire types

- `ConnectorServiceState {connected, pending, status, accounts:
  [{id, alias?, status}]}` (`server/composio.ts:48-59`).
- The connector card: `message.kind = "connector"`, `message.connector =
  {slug, label, description, status: "required" | "authorizing" |
  "connected" | "failed", resumeKey, alias?, resumed?, stopped?, dismissed?,
  superseded?, error?, source?}` (`server/host/connector-cards.ts:76-82`,
  `src/components/ConnectorCard.tsx:23-37`). `source` is `"composio"`,
  `"mcp"` or `"github"`, and a `"github"` card on a Team Cloud also has
  `person` (`238f2c67e:packages/phone-protocol/src/connector-card.ts:2-9`)
  (changed in v0.1.181).
- The card request answer: `{messageIds, authConfigNote?, connectedNote?,
  nothingToSignIn?}` or `{error}` (`server/host/connector-cards.ts:24`).
- The send card: `kind: "options"`, `card.title: "Send on your behalf?"`,
  `options: ["Allow", "Deny"]`, `outboundRequest: {tool, app, calls}`
  (`server/outbound-hold.ts:58-72`).
- The decision row: `decision: "auto-approved" | "auto-denied" |
  "card-shown"`, `source: "connector-scope" | "outbound"`, `rule`
  (`connectorTools.<app>`, `scope:<app>:<reason>`, `full-access`, `allow`)
  (`server/index.ts:14157-14250`, `server/outbound-hold.ts:73-76`, `:113`).
  A call of the connector gate has the rule `outside-turn:<app>` or
  `outside-turn:mcp:<server>` (`238f2c67e:server/connector-gate.ts:191`)
  (changed in v0.1.184).

### 4.5 Routes

| Route | Use | Source |
|---|---|---|
| `GET /api/connectors/catalog` | the catalog | `server/routes/connectors-listing.ts:18-29` |
| `GET /api/connectors/connected` | the inventory | `:30-48` |
| `GET /api/connectors[?services=a,b]` | the status of some apps | `server/index.ts:14750-14762` |
| `GET /api/connectors/tools` | tools for the grant picker | `:14738-14749` |
| `GET /api/connectors/suggestions` | "Also useful" | `server/routes/app-suggestions.ts` |
| `GET`, `POST /api/connectors/composio-users` `{userId}` (new in v0.1.193) | list the Composio users of the project, switch the user. Admin only, 403 on a shared server | `eb9059671:server/routes/composio-users.ts:1-57`, `eb9059671:server/index.ts:12005` |
| `POST /api/connectors/composio-users/refresh` (new in v0.1.198) | read the users again, as when the Apps page opens. It never adopts a user | `68e42e6e61:server/routes/composio-users.ts:88-101` |
| `GET`, `POST /api/connectors/composio-users/organizations` `{orgId}` (new in v0.1.198) | the organizations of the saved personal key, and the choice of one. 403 on a shared server | `68e42e6e61:server/routes/composio-users.ts:70-87` |
| `POST`, `GET`, `DELETE /api/connectors/composio-sign-in` (new in v0.1.198) | start Sign in with Composio, read its state (the key one time when approved), stop it. Admin only, 403 on a shared server or while the key is held | `68e42e6e61:server/routes/composio-users.ts:59-69` |
| `POST /api/connectors/{slug}/authorize` `{alias?}` | start a sign-in | `:14763-14767` |
| `DELETE /api/connectors/{slug}/accounts/{id}` | remove one account | `:14768-14771` |
| `DELETE /api/connectors/{slug}` | remove the selected account | `:14768-14771` |
| `/api/bots/{bot}/connector-cards/{msg}/(authorize\|status\|resume\|dismiss)` | card actions | `:14773-14832` |
| `POST /api/internal/connectors/mcp` | the relay | `:14144-14314` |
| `POST /api/internal/connectors/request`, `/find` | card request, search | `:14326-14329` |
| `POST /api/cloud-connections/connected-apps` `{share, apps?}` or `{apiKey, userId, apps?}` | adopt on the own Cloud | `server/routes/cloud-connections.ts:76-108` |
| `PUT /api/team/connection-scopes` | team or person scope | `server/routes/team-connections.ts:52-71` |
| `GET /api/connectors`, `GET /api/connectors/connected`, `POST /api/connectors/{slug}/authorize`, the two `DELETE` routes, on a Team Cloud (changed in v0.1.195) | the admin's own state, Connect and Disconnect for a `person` app; a 503 when the team's apps cannot be read | `26a102f16:server/routes/settings-own-apps.ts:25-60`; `26a102f16:server/index.ts:14648-14658` |
| `GET/POST/DELETE /api/team/my-connections/apps/…` | a member's own apps | `:79-133` |

Broker routes that the local server calls: `POST /v1/installations`,
`GET /v1/me`, `GET /v1/catalog`, `GET /v1/connectors[/connected]`,
`POST /v1/connectors/{t}/authorize`, `DELETE /v1/connectors/{t}[/accounts/{id}]`,
`POST /v1/mcp`, `POST /v1/files/upload`, `POST /v1/installation/share`,
`POST /v1/installation/adopt`, `PUT /v1/installation/cloud`,
`DELETE /v1/installation`. The app event routes are in
[`automations.md`](automations.md).

## 5. The UI

### 5.1 The Apps page (`src/components/PluginsPanel.tsx`)

1. **Where.** The sidebar pill "Connect apps", or "Apps" when an app is
   connected, opens the page. It shows three logos: connected apps first,
   then Gmail, Slack and Notion (`src/components/SidebarConnectApps.tsx:16-27`,
   `:72`). A logo without a catalog image comes from a Google favicon address
   (`:53`).
2. **Filters:** Marketplace, Connected and MCP (`PluginsPanel.tsx:96`). 48
   tiles show before "show all" (`:98`).
3. **First paint** uses the 30 s memory copy, else the `localStorage` copy,
   else nothing (`:124-129`). "Loading" shows only when there is no copy.
4. **The tile** (`src/components/AppTile.tsx`). The main button reads
   Included, Checking…, Unavailable, Continue, Check status, Reconnect, Add
   account, Retry or Connect (`src/lib/connector-status.ts:45-59`). The line
   under the name:
   - "Finish setup in your browser" while a link is live.
   - "Finish setup in your browser, or disconnect the pending account below
     to start again" after the link expired.
   - "Signed out. Reconnect to keep using it.".
   - "Authorization expired. Try again." (`AppTile.tsx:89-99`).
   Each account has a row with its alias or id, its status, Reconnect and
   Disconnect (`:201-240`). "Bots with limited tools: {count}" links to the
   Access page of each bot (`:241-262`).
5. **Connect.** One app at a time. The tab opens in the click. The tile then
   shows `INITIATED` at once and polls (section 3.7). A blocked tab gives
   "Your browser blocked the connection page. Click Continue to open it."
   (`PluginsPanel.tsx:338-390`).
6. **Disconnect** asks first: "Disconnect {identity} from {service}? Only
   this {service} account will be revoked. Your other {service} accounts will
   stay connected." (`:53-59`, `:392-398`).
7. **Notices** (`:606-653`):
   - stale: "Showing what was connected last time. The credential store
     couldn't be opened just now, so these couldn't be re-checked. Your apps
     are still connected. Restarting {app} usually clears this." with "Reset
     saved keys" (`src/components/SavedKeysReset.tsx:10-33`).
   - not set up: "Connected apps are not set up yet. To connect Gmail, Slack
     and more, add a project key in Settings → AI → Other services, under
     Self-host connected apps.", with "Open settings".
   - the service is down: "Connected apps are temporarily unavailable. Retry
     after restarting the host, or configure the connection service there.".
   - curated list in self-hosted mode: "Showing featured apps. Update your
     connected apps key for the full catalog.".
   - a member without admin: "Only an admin of this installation can connect
     apps here." (`:199`).
8. **After a first connection**, the toast "Your bots can now use {app}."
   with "Change", and the modal "Which bots can use {app}?" with one switch
   for each bot and "Done" (section 3.10).

### 5.2 The connector card in a chat (`src/components/ConnectorCard.tsx`)

The card shows in a bot chat, in a group chat with the face of the bot that
asked, and in the inbox (`src/components/ChatView.tsx:670`,
`src/components/GroupView.tsx:250`, `src/components/inbox/InboxAnswer.tsx:59`). A
card with `source: "github"` shows the GitHub sign-in card in its place
(`238f2c67e:src/components/ConnectorCard.tsx:24-26`) (changed in v0.1.181).
That card is in [`github-sign-in.md`](github-sign-in.md).

| State | What it shows |
|---|---|
| `dismissed` or `superseded` | nothing (`:85`) |
| stopped, not connected | "{label} · Stopped" (`:149-156`) |
| `connected` | "{label} · Connected", then " · Continuing" when resumed. "Continue task" until resumed (`:158-175`) |
| `required` | title = label, the description, "Requested by your bot", "Connect securely", "Not now" (`:184-205`) |
| `authorizing` | a spinner, "Waiting for sign-in…", "Open again" |
| `failed` | the error and "Try again" |

- The hint under the button: "Sign in or enter the app key on the secure
  connection page, never in chat." (`:211`).
- When the server asks for a label, the card shows "This app already has an
  account. Add a label such as work or personal to connect another." or
  "Another account already uses that label. Choose a different one.", and an
  input of at most 64 characters (`:213-232`). The card finds these cases
  with a regular expression on the English error
  (`src/lib/connector-status.ts:37-43`).
- An invalid address gives "The connection service returned an invalid
  authorization link." (`:103-104`).
- "Open authorization page" shows while a link is live (`:234-243`).
- **"Also useful"** under the card offers two or three other apps. A tap
  connects through the Apps route, not the card route, and polls
  (`src/components/ConnectorAlsoUseful.tsx:15-63`).
- The MCP Sign in card uses the same component
  ([`custom-mcp-servers.md`](custom-mcp-servers.md) section 3.8). For an MCP
  card a 409 is a neutral line. For an app card it is a red alert
  (`src/components/ConnectorCard.refusal.test.ts:57-75`).

### 5.3 The Access page of a bot (`src/components/bot-settings/AccessSection.tsx`)

1. **"Connected apps"** card with the switch (`:694-745`). The text under it
   (`en.json:7364-7369`):
   - not set up: "Connect apps in App Settings before giving this bot
     access.".
   - wrong engine: "This bot's current model cannot use connected apps.".
   - tools limited: "Tool access is tailored per app. Expand an app below to
     edit its tools.".
   - no tools: "Every connected app is currently limited to no tools. Expand
     an app to grant tools.".
   - on: "Let this bot use your connected Gmail, Calendar, Slack, and other
     apps.".
   - off: "Keep your connected apps unavailable to this bot."
2. **"Limit this bot to specific apps"** with Off, Read and Read & write for
   each app, and "Accounts this bot may use" (section 3.10). It shows only
   when the inventory is ready, and not for a new bot (`:730-732`). An
   unreadable inventory is "unknown", not "nothing connected"
   (`src/components/bot-settings/useBotApps.ts:46-47`). The Email app shows
   as one more app, `email`.
3. **"Per-app tools"**: a row for each app with "All tools", "No tools",
   "Tools: {count}" or "Custom grant". Open it for "All tools", the verb
   chips, a search box and a checkbox for each tool. "All tools for every
   app" clears the record (`:318-432`).
4. **"Connect an app…"** closes the settings and opens the Apps page. An app
   connected there goes to that bot, also when its apps were off
   (`src/components/AppGrantPrompt.tsx:30-36`).

### 5.4 The member page on a Team Cloud (`src/components/MemberApps.tsx`)

A member who cannot save settings sees this page in place of the Apps page
(`src/App.tsx:524`). It lists only the apps with scope `person`: "Apps you
connect here are yours alone in {team}: only your own private chats use
them." One button for each app: Connect, Disconnect or Reconnect. The page
reads again on window focus, because the sign-in ends in another tab
(`:40-46`, `:105-109`).

### 5.5 The send rule (Permissions)

"Sending on your behalf": "Emails, messages, posts, invites, and payments
through connected apps. Reading and drafting don't count as sending. Full
access sends without asking unless you set a rule here." The two choices are
"Ask every time" ("Every send waits for your tap.") and "Send without asking"
("Sends go out without waiting for your tap.") (`src/locales/en.json:3585-3590`).
Simple mode hides the row (`src/components/bot-panel/AdvancedSettingsRow.tsx:9`).

## 6. The tests

| Behaviour that the reference guarantees | Test |
|---|---|
| A project key goes only to the project, never to the broker. Clearing it moves to the broker at once | `server/composio.test.ts:653-755` |
| An `mcp-session-id` never crosses from one backend to another | `server/composio.test.ts:584-651` |
| One stable Session for each installation, with multi-account mode and cap 10. A legacy Session is made again under the same Composio user | `server/composio.test.ts:762-810` |
| The account plan: label rules, replace of a non-active label, the `omb-retry-` alias, the cap of 10 | `server/composio.test.ts:1170-1415` |
| An old Session gets cap 10 in place, once. A failed PATCH does not stop the link | `server/composio.test.ts:1417-1469` |
| The auth config rules, the pick file (`0600`, no key, kept after a restart), Tool Router on, the managed mode refusal | `server/composio-auth-configs.test.ts:190-442` |
| Inventory: incomplete pages refuse opaque calls. A failed read is not kept | `server/composio-inventory.test.ts:37-152`, `server/composio.test.ts:991-1068` |
| The shared inventory: one read for 20 s, forgotten after a change | `server/composio-inventory-shared.test.ts:35-121` |
| The service slugs: 60 s, stale to 5 min, a turn waits at most 5 s | `server/composio-service-slugs.test.ts:51-156` |
| The catalog: stale-while-revalidate, the file, never a shorter list, backoff | `server/composio-catalog.test.ts:43-301` |
| Reuse of an earlier user, never on a shared server | `server/composio-reuse.test.ts:70-182` |
| Upload links only to Composio, S3 and R2 hosts | `server/composio-files.test.ts:17-80`, `shared/composio-storage.test.ts:9-71` |
| Erase: 202 calls again, 401 counts as erased, other errors keep the token | `server/composio-broker-access.test.ts:21-58` |
| The desktop broker registration. With an own key or the switch off, nothing goes to the broker | `electron/managed-composio.test.mjs:16-210` |
| A Cloud home: 401-only rotation, never an unsaved token, never a new installation over an unreadable file | `server/cloud-connected-apps.test.ts:88-415` |
| The bridge: numbers, the card request, the local `initialize`, the 3 s list budget, the four meta tools in an outage, no tools on a refusal, the grants filter, the named tools, the argument fitting | `server/connector-proxy.test.ts:52-891` |
| The last good list keeps at most 128 backends, drops the oldest, and keeps the first 16 pages of a long list (added in v0.1.192) | `b73c43d5e:server/connector-tools-list.test.ts:234-259` |
| Scopes: the read verbs, the account limit, a batch refused whole, the widening rules | `shared/connector-scopes.test.ts:13-218` |
| The scope hint only on failed calls | `server/connector-scope-hint.test.ts:17-115` |
| End to end: a read-only Gmail hides `gmail.send_email`. A HighLevel write is refused. A file is uploaded and a hidden file is refused | `server/connected-app-tools.e2e.test.ts:49-192` |
| The listing routes and their answers | `server/routes/connectors-listing.test.ts:27-58` |
| Sign in with Composio: the approval page, one poll each 5 s, a refusal, the stop after 10 minutes, a cancel. The routes are admin only and give 403 on a shared server or with a guest (new in v0.1.198) | `68e42e6e61:server/composio-sign-in.test.ts:59-148` |
| A personal key: the organization, the project and the user, the refusals, a hold on a shared server with no call to Composio, Remove that deletes in Composio, the relay with the scope headers (new in v0.1.198) | `68e42e6e61:server/composio-personal-key.test.ts:267-462` |
| The choice of the Composio user: no guess with several users, `default` is not preferred, a refresh never adopts, a switch is never saved after a change of key or of the shared state, a key with a line break is never echoed (changed in v0.1.198) | `68e42e6e61:server/composio-users.test.ts:210-651` |
| The browser contract of the sign-in: the tab, the blocked tab, reuse of a link, Reconnect, the label | `scripts/verify-connected-apps.ts:105-242` |
| The card states and the alias input | `src/components/ConnectorCard.test.ts:22-83` |
| Grant helpers: seeding of other apps, unreadable records, verb classes | `src/lib/connector-grants.test.ts:12-146` |
| The app switch and its patch | `src/lib/bot-app-access.test.ts:6-84` |
| The account checkboxes keep a limit | `src/components/bot-settings/ConnectorScopesControl.dom.test.ts:30-44` |
| A first connection switches on a bot with an app limit that did not list it | `src/components/PluginsPanel.grants.test.ts:213-225` |

No test covers:

- the 401 rotation on the desktop (`electron/managed-composio.mjs:82-84`).
- the per-tool grant panel and its verb chips (`AccessSection.test.ts` has no
  "Per-app tools").
- the loss of other members' tokens after a bad `apps.json`
  (`server/team-connections.ts:161-163`, `:284-286`).
- a loopback GET of `/api/connectors/composio-sign-in` without the
  desktop owner header (the test calls the route handler only,
  `68e42e6e61:server/composio-sign-in.test.ts:117-128`) (v0.1.198).
- the organizations route while a guest is signed in (v0.1.198).

The verification notes name more tests that were not read:
`server/index.test.ts -t 'second-account cards|retries abandoned connector OAuth'`,
`server/trust-controls.e2e.test.ts`, `server/outbound-hold.test.ts`,
`server/gmail-draft-policy.test.ts`, `server/connector-app-tools.test.ts`
(`docs/verification/connected-apps-oauth.md:6-10`,
`docs/verification/gmail-drafts.md:14`).

## 7. Ours compared

Our crates have no code for this feature yet. `crates/bot-engine/src/lib.rs`
has one line, and `bot-protocol` has only the message, event and id types
(ours). Decision D12 chooses custom MCP servers, then Composio with the
person's own key, and no broker of ours. The plan of the custom servers is in
[`../../plan/custom-mcp-servers.md`](../../plan/custom-mcp-servers.md)
(P230 to P245).

| Part | Reference files | Ours: crate and module | Difference |
|---|---|---|---|
| Wire types: grants, scopes, the send rule, the card | `packages/phone-protocol/src/connector-scopes.ts`, `wire.ts:249-256`, `outbound.ts` | `bot-protocol`, a new module `connector` | Not built |
| The decision for one call | `server/connector-verdict.ts`, `connector-scopes.ts:94-110`, `server/outbound-hold.ts:31-37` | `bot-core`, a pure function | The reference splits it over three files and the relay route |
| The bot grants and the switch | `server/store.ts:318`, `:1486`, `server/routes/bot-patch.ts` | `bot-core`, the bot row (step 8) | Not built |
| The Composio client: Session, inventory, sign-in, catalog | `server/composio.ts`, `composio-session.ts`, `composio-project.ts`, `composio-catalog.ts` | `bot-engine`, a module `composio` | D12: project key only |
| The relay | `server/index.ts:14144-14314` | `bot-engine`, with the decision from `bot-core` | D12 says the engine gets the Composio endpoint. The reference never does that |
| The bridge | `server/connector-proxy.ts`, `connector-advertisement.ts`, `connector-app-tools.ts` | `bot-engine`, the same gate process as P231 | Not built |
| The secret store | `electron/main.mjs:385-433`, `electron/secure-credentials.mjs` | `bot-core` (P232), `bot-desktop` for the keychain | P232 already asks for a typed error and an encrypted store |
| The connector card | `server/host/connector-cards.ts`, `src/components/ConnectorCard.tsx` | `bot-core` (the stored card), `bot-desktop` | Not built |
| The Apps page and the Access page | `src/components/PluginsPanel.tsx`, `AccessSection.tsx`, `AppGrantPrompt.tsx` | `bot-desktop` | Not built |
| The managed broker, Cloud sharing, Team Cloud | `cloudflare/composio-broker/`, `server/composio-share.ts`, `server/team-connections.ts`, and since v0.1.195 `server/routes/settings-own-apps.ts` and `server/team-tiers.ts` | none | Out of scope (D10, D12) |
| The Email app (IMAP and SMTP) | `server/email/` | none | Not in the plan. Since v0.1.190 it also saves drafts over IMAP and attaches the bot's own files (`54a74441f:server/email/client.ts:470-500`, `54a74441f:server/index.ts:12949`). Since v0.1.194 it also moves messages between folders (`26a102f16:server/email/client.ts:394-420`) |

## 8. Where we can be better

Each point has a reason. The problems of `changelog.md` section 5 that the
reference has here come after the list.

1. **One grant model, not three layers.** The reference has `composio`,
   `connectorTools` and `connectorScopes`. It needs `grantScopedApps` to keep
   them in step at load and on each patch
   (`packages/phone-protocol/src/connector-scopes.ts:125-134`). We can have
   one type for each app: off, or on with a level (read or write), a tool set
   (all or names) and an account set (all or ids).
   - Why: fewer states and no migration. The compiler refuses an account
     limit for an app that is off, which the reference drops at run time
     (`:73-74`).
2. **A switch must not drop account limits.** `withBotApp` builds
   `{apps}` again and loses `accounts` (`src/lib/bot-app-access.ts:34-42`).
   The server replaces the whole field (`server/routes/bot-patch.ts:277`,
   `server/store.ts:1486`). So "Done" in "Which bots can use {app}?" or an
   automatic grant clears "Accounts this bot may use" for every app of that
   bot.
   - Why: a known loss of a limit ("an access right in the wrong place").
     With one typed model (point 1), a change of one app cannot touch
     another.
3. **A new connection does not widen a limited bot.** A first connection by
   an admin switches the app on for each bot whose `composio` is not
   `false`, also for a bot with an app limit that did not list it
   (`src/components/AppGrantPrompt.tsx:125-132`, test
   `src/components/PluginsPanel.grants.test.ts:213-225`). The limit says
   "Everything else is off for this bot." (`en.json:7393`).
   - Why: least privilege, and the text of the reference itself. The person
     can still grant from the modal.
4. **Widening is a privileged write for each grant field.** A wider
   `connectorTools` and `composio: true` do not count as "loosened"
   (`server/routes/bot-patch.ts:621-648`). Also, `patchBot` puts a grant in
   force in memory before the save, and does not roll back if the save fails
   (`server/store.ts:1485-1486`). Only a wider `toolScope` waits for the save
   (`:1497-1500`).
   - Why: our `AGENTS.md` rule (the row and its event in one transaction
     before anything acts), and P243.
5. **The account plan cleans up pending accounts.** A retry with no label
   adds an `omb-retry-` account and leaves the earlier pending ones
   (`shared/connector-account-link.ts:30-36`,
   `server/composio.test.ts:1297-1325`). They count toward the cap of 10
   only until Composio marks them `EXPIRED`, about 10 to 12 minutes
   (`src/components/ConnectorCard.tsx:18-19`). Then they stay as dead rows
   until the person disconnects each one (`src/components/AppTile.tsx:89-99`).
   - Why: "the same work done two times" (v0.1.54) is only half fixed. Each
     retry leaves one more account in Composio and one more row in the UI.
6. **Reconnect deletes after success, not before.** The Apps page deletes
   the old account and then starts the sign-in
   (`src/components/PluginsPanel.tsx:349-352`). If the start fails, the
   account is lost.
   - Why: "the same work … lost". The plan already has `replace`, so the
     server can delete the old account when the new one is `ACTIVE`.
7. **Each small state file follows the failed-read rule.**
   - `composio-auth-configs.json`: a failed read gives `{}`, and the next
     pick writes over the file (`server/composio-project.ts:232-241`,
     `:276-285`).
   - `team-connection-scopes.json`: the same (`server/team-connections.ts:46-51`,
     `:59-65`).
   - `people-connections/apps.json`: the same, and the next registration
     writes a file with only the new member. The tokens of the other
     members are lost (`:161-163`, `:280-286`). (Changed in v0.1.201:
     a file of the old broker address is no longer read as empty. A
     failed read still is. See the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)", point 2.)
   - `connected-apps-installation.json`: invalid JSON, or valid JSON of the
     wrong shape with version 1 or none, reads as "none"
     (`server/cloud-connected-apps.ts:75-80`).
   - Why: "a file written over after a failed read". The reference fixed
     `credentials.bin` and `config.json`, but not these. Our answer in
     `changelog.md` section 7 (a save takes a value that only a good load
     makes) covers them all.
8. **The send rule holds on every path.** "Ask every time" holds a Composio
   send at Full access (`server/outbound-hold.ts:31-37`). It does not hold an
   Email app send. At Full access `autoVerdict` approves before the outbound
   guard (`54a74441f:server/auto-approve.ts:117`, `:119`), and only
   `server/outbound-hold.ts` reads `bot.outbound`
   (`54a74441f:server/outbound-hold.ts:54`, `:110`) (changed: the
   connector gate of a bot page reads it too, but not the Email app path.
   See the section "Changes up to `3597bf62b6`", point 11). Since v0.1.190 that
   send can carry up to 10 of the bot's files, and no card or decision row
   names them (`54a74441f:server/email/host.ts:187`,
   `54a74441f:server/index.ts:12949`) (changed in v0.1.190).
   - Why: the UI promises "Every send waits for your tap." The section 7
     answer to "the approval model changed" (one pure function) closes this.
9. **Held sends survive a restart.** The "Send on your behalf?" requests are
   in a map in memory (`server/outbound-requests.ts:22`).
   - Why: "state lost at a restart". A stored row with its event lets the
     card settle or fail cleanly after a restart.
10. **A failed apps setup does not stop the turn.** A room turn does not
    start when `appsIntegrations` throws (`server/index.ts:9661-9674`). The
    bridge already has a good outage path: four meta tools and a note
    (`server/connector-discovery-fallback.ts:1-10`).
    - Why: "one slow or stuck part blocks the others". The turn can run
      without the bridge and say so one time, as P240 asks for MCP servers.
11. **Typed refusals in place of English text.** The UI finds the two label
    cases with a regular expression on the server's English error
    (`src/lib/connector-status.ts:37-43`).
    - Why: our rule of typed refusals. A translated or changed message breaks
      the card.
12. **The decision is one function, called two times.** The relay checks
    the call when it arrives and again in `beforeSend` (`server/index.ts:14175-14250`,
    `:14277-14300`). The code repeats the checks by hand.
    - Why: less code, and the two checks cannot drift.
13. **The account hint names only allowed accounts.** After a wrong-account
    refusal, the relay names the other active accounts of the app. Its list
    comes from all connected services of the installation, with no filter by
    the bot's account limit (`server/index.ts:14313`,
    `server/connector-account-hint.ts:53-95`). The hint also says "an alias
    or an id", but a bot with a limit is refused an alias
    (`packages/phone-protocol/src/connector-scopes.ts:106-107`).
    - Why: the hint tells a limited bot about accounts it may not use. This
      is against the rule of the reference itself: "Never lists what the bot
      could have called instead" (`server/connector-verdict.ts:166`). The
      model then retries with a value that the check refuses.
14. **Numbers without loss.** The bridge refuses an argument with a number
    above 2^53 (`server/connector-proxy.ts:397-425`). A Rust JSON value can
    keep the raw number text (`serde_json` with `arbitrary_precision`).
    - Why: one refusal less, and the model does not need to know about it.
15. **No third-party favicon look-up.** The sidebar loads app logos from a
    Google favicon address (`src/components/SidebarConnectApps.tsx:53`).
    - Why: the app names that a person uses go to a third party.
16. **Pending links survive a reload.** The links are in component state
    only (`src/components/ConnectorCard.tsx:28`). After a reload the person
    must start a new sign-in, and that can make one more pending account
    (point 5).
    - Why: "the same work done two times". The server can keep the link
      with its card, never in the transcript.
17. **A draft is not saved after a stop.** `saveDraft` does not check that
    the turn is live, but `sendMessage` checks it just before SMTP
    (`54a74441f:server/email/client.ts:439`, `:449`, `:477-500`). The
    host checks only before and after the call
    (`54a74441f:server/email/host.ts:184`, `:210`). So a person stops the
    bot, and a draft still comes into the mailbox (new in v0.1.190).
    - Why: an outside write after a stop surprises the person. One check
      right before each outside write closes it.
18. **The attachment limits are checked before the read.** The host adds a
    file to the total only after it reads the whole file, up to 100 MiB
    (`54a74441f:server/email/host.ts:107-113`,
    `54a74441f:server/bot-attachment.ts:183`). The 25 MiB limit counts raw
    bytes, and no check reads the size limit of the SMTP server
    (`54a74441f:server/email/client.ts:417`, `:424-426`) (new in v0.1.190).
    - Why: a check of the file sizes before the read uses less memory. A
      refusal before the SMTP call is clearer than a server fault.
19. **A draft goes only into a drafts folder.** Any folder name is taken
    as the Drafts folder, also `INBOX`, and `replace_uid` deletes a message
    there when it has the `\Draft` flag
    (`54a74441f:server/email/client.ts:470-473`, `:487-496`). The README
    and a test title give a different order (`54a74441f:server/email/README.md:5`)
    (new in v0.1.190).
    - Why: one clear rule. A folder that the server marks `\Drafts`, or a
      folder that the person chose, is the only target.
20. **A saved draft shows in the chat, and the files of a send are
    named.** A send adds one activity row with the address and the number
    of recipients. A draft adds no row, and no row names the attached
    files (`54a74441f:server/email/host.ts:187`, `:212-217`, test
    `54a74441f:server/email/drafts-attachments.test.ts:146-150`) (new in
    v0.1.190).
    - Why: the person can see later what the bot saved, and which files
      left the computer.
21. **The account plan reads the accounts of the user of the link
    Session.** The broker reads the acting user from a record that the
    Session read can change in place
    (`b73c43d5e:cloudflare/composio-broker/src/index.ts:404-406`,
    `:417-419`). So the order of two reads decides whose accounts the plan
    checks. One change for speed broke that order, and the fix came on the
    same day (`09cc1bf48:cloudflare/composio-broker/src/index.ts:712-715`,
    `b73c43d5e:cloudflare/composio-broker/src/index.ts:712-714`). The local
    server takes the user from the Session that it links with
    (`server/composio.ts:857-860` at `b73c43d5e`).
    - Why: one user value, taken from the Session and given to the list,
      the plan and the link, cannot get out of step. In Rust a read of the
      row gives a new value and does not change the old one in place.
22. **The person chooses the Composio user, and a failed read stops the
    save.** A key save can adopt a foreign user with no question, and the
    bots with apps on then get that user's apps
    (`eb9059671:server/composio-users.ts:98-107`, `:136-154`;
    `eb9059671:server/inherited-apps.ts:30`). The file of exclusions is
    written over after a failed read
    (`eb9059671:server/composio-user-choice.ts:36-52`) (new in v0.1.193).
    - Why: a typed store row cannot be read as empty by mistake, and a
      card that names the new apps keeps the person in control.
23. **The writes to the person's Composio project are named to the
    person.** A key save turns Tool Router on and saves auth-config picks
    in the person's project before the Session is made. A failure is only
    logged, and the writes stay when the save then fails
    (`eb9059671:server/composio-users.ts:111-132`, `:152`;
    `eb9059671:server/routes/config.ts:453-457`) (new in v0.1.193).
    - Why: the person sees each change that our app makes outside this
      computer.
24. **A start step never writes a file that it could not read.** On a
    Team Cloud, a scopes file that cannot be read gives empty data. The
    first start then writes the whole file, so each `person` app and
    server becomes the team's (`26a102f16:server/team-connections.ts:54-76`;
    `26a102f16:server/host/team-connections-host.ts:116-117`, derived)
    (new in v0.1.195).
    - Why: a one-time migration that runs after a failed read makes the
      loss lasting. Our store runs a migration only after a load that
      worked.
25. **A move of mail asks as a send asks.** The move tool of the Email
    app is not an outbound tool. At Full access it runs with no ask, and
    below Full access a saved "Always allow" approves it
    (`26a102f16:packages/phone-protocol/src/outbound.ts:116-128`;
    `26a102f16:server/auto-approve.ts:117`, `:121`). The release note says
    "after asking you, as they do before sending" (new in v0.1.194).
    - Why: a move to the trash is how the tool deletes mail. The person
      expects the ask that the release note promises.
26. **Each refusal of a role limit has its own typed code.** The tier
    refusal of an app and of a model uses `code: "managed_policy"`, the
    code of the admin's managed policy
    (`26a102f16:server/routes/team-connections.ts:52-53`;
    `26a102f16:server/index.ts:7493-7494`) (new in v0.1.195).
    - Why: `AGENTS.md` asks for typed refusals. The window can then name
      the rule and the person to ask.
27. **A key from a browser sign-in stays in the server** (new in
    v0.1.198). In the reference the GET of the sign-in route gives the
    personal key to the caller one time, and the page saves it
    (`68e42e6e61:server/composio-sign-in.ts:72-75`;
    `68e42e6e61:server/routes/composio-users.ts:7`, `:64`). A loopback
    GET on the desktop passes with no desktop owner header
    (`68e42e6e61:server/request-auth.ts:693-718`, `:794`). The server can
    save the key itself and give the page only "linked".
    - Why: the key then never crosses to a page or to a local program.
      Changelog theme: "A secret or an access right in the wrong place".
28. **One rule holds a personal key for each route that uses it** (new in
    v0.1.198). The organizations route checks `shared()` only
    (`68e42e6e61:server/routes/composio-users.ts:72`), while the sign-in
    route also checks the hold for a guest (`:61`). One function can give
    the key, or a typed "held" refusal, to every caller.
    - Why: a rule in two places drifts.
29. **Remove names where it deletes** (new in v0.1.198). Under a personal
    key, Remove deletes in the person's For You store, which the
    person's other Composio programs also use
    (`68e42e6e61:server/composio-user-choice.ts:18-22`). The card can say
    "This also removes it from your Composio account".
    - Why: the same button hides on a project key and deletes on a
      personal key.

**Problems of `changelog.md` section 5 in this feature:**

| Problem | In the reference now | Point |
|---|---|---|
| A secret or an access right in the wrong place | Solved for the key: the bridge gets a loopback token only (`server/composio.ts:247`). "Connected apps are per bot" (v0.1.76): the switch is checked at mount, on each frame and before dispatch (`server/index.ts:7786`, `:14146-14150`, `:14279-14280`). "Bind MCP sessions to the current acting user" (v0.1.131): solved in the broker (`cloudflare/composio-broker/src/index.ts:315-322`) and on the server (`server/composio.ts:286-295`, `server/host/team-connections-host.ts:300-306`). Open: grants widened by an automatic grant, account limits dropped, a wider `connectorTools` not counted as loosened, an account hint that names accounts outside the limit. Since v0.1.190 (`d265ee46c`), an Email app send or draft can carry up to 10 of the bot's own files, by the source rule of `attach_file`. At Full access no card names them, and no row names them (`54a74441f:server/index.ts:12949`, `54a74441f:server/email/host.ts:187`). In the range to v0.1.192, a change for speed made the broker list the accounts of the former user while an adopt moved the installation. The fix came on the same day, and no tag has the fault (`b73c43d5e:cloudflare/composio-broker/src/index.ts:712-714`, commits `09cc1bf48`, `b3c00671d`) Since v0.1.198 a personal key is held on a shared server and with a guest, and stays off My Cloud. Open: the sign-in GET gives the key to the page and to a loopback reader (point 27), and the organizations route skips the hold (point 28) | 2, 3, 4, 13, 20, 21, 27, 28 |
| The same work done two times, or lost | v0.1.54 is fixed for one label (`shared/connector-account-link.ts:29`). Open: pending accounts with other labels stay. Reconnect deletes first. Handled in v0.1.190: a draft replace saves the new draft first and reports a failed delete, so the bot does not save it again (`54a74441f:server/email/client.ts:495-497`) | 5, 6, 16 |
| State lost at a restart | The Session and the user ids are saved (`server/composio-session.ts:240`). The Cloud token is saved before use (`server/cloud-connected-apps.ts:176-177`). The v0.1.141 note "keep their saved keys when they restart" is probably about command MCP servers (section 9). Open: held sends | 9 |
| A file written over after a failed read | Repeated in v0.1.195 for `team-connection-scopes.json`: the first start on a team writes over a file that it could not read (`26a102f16:server/team-connections.ts:54-76`, point 24). v0.1.151 is fixed for `credentials.bin` (`electron/secure-credentials.mjs:42-61`) and `config.json` (`server/config.ts:883-885`). Open: four other files. v0.1.193 adds a fifth: `composio-users.json` (`eb9059671:server/composio-user-choice.ts:36-52`) | 7, 22 |
| One slow or stuck part blocks the others | v0.1.177 is fixed: 1 s `initialize`, 3 s list, four meta tools (`server/connector-proxy.ts:38-42`). 5 s wait for the slugs (`server/composio.ts:603`). Open: a room turn fails when the apps setup throws | 10 |
| The approval model changed | Since v0.1.194 the Email move tool asks only below Full access with no saved grant, and the release note promises an ask (point 25). No card at Full access (v0.1.111), then 25 a day (v0.1.141), then no cap (v0.1.144). Now: no card and no cap at Full access with no rule. "Ask every time" holds at every level on the Composio path (`server/outbound-hold.ts:31-37`). Open: the Email app path, which since v0.1.190 also carries files. A draft is not an outbound tool, so a saved "Always allow" approves it (`54a74441f:packages/phone-protocol/src/outbound.ts:126`) | 8 |
| The size of the tool list of one turn | The bridge reads its own share of the budget (`server/drivers/turn-mcp.ts:65-79`). The grants filter trims the list. The "three small tools" are the tool directory (`agent-tools.md:70`). In v0.1.190 the estimate of the Email group grows from 1300 to 1900 tokens for each request, for the draft tool (`54a74441f:packages/phone-protocol/src/tool-groups.ts:13`, commit `b32b52cb5`) | none new |
| Memory and the number of processes | Since v0.1.192 the last good tool lists have a limit: 128 backends and 16 pages each (`b73c43d5e:server/connector-tools-list.ts:37-38`). Before, the map had no limit | none new |
| A feature added, then removed or reversed | The two-key Connect flow became one project key (v0.1.22, commit `81a9e5432`), then the managed broker became the default. Grants by five verb classes were planned and superseded (`docs/superpowers/plans/2026-08-31-04-connector-scopes.md:3-9`). A read and write level was built later. A warning dialog for the first grant was removed, and its strings stay (`en.json:6898-6901`) . In the range to v0.1.192, two changes were reversed on the same day: the order of the broker reads (`09cc1bf48`, `b3c00671d`) and the page that the last good list drops (`fed50f025`, `71e14fadd`). In v0.1.198 the personal key, refused in v0.1.193, is accepted, and Remove under it deletes in Composio, where v0.1.193 made Remove only hide | 1 |

## 9. Not verified

- The update of 2026-11-30 (`fa1a92378`): `server/index.ts` was read only
  in the changed ranges (2920-2932, 8225-8240, 9640-9682, 9990-10025), and
  the new test only in its diff (`server/connected-app-tools.e2e.test.ts`
  194-230). Whether the preview (`:2929`) and a room turn can show a
  different part for one bot was not checked. The test was not run.
- Where the error of `appsIntegrations` in a direct turn goes. Line
  `server/index.ts:7786-7788` has no local catch, and the caller was not
  traced.
- That the v0.1.141 note "Connected apps keep their saved keys when they
  restart" is commit `57b4fb016` ("Restart a command MCP server without
  losing its saved keys"). The first tag that contains that commit is
  v0.1.141 (`git tag --contains`). The Email app, which keeps a password,
  also came in v0.1.141, so the note can be about either. No code of the
  connector service matches the note.
- How other engines than Claude mount the Email app and ask for its send
  and its draft. Only `server/drivers/claude.ts:1053` (`:988` at
  `54a74441f`) was read. Section 3.9 holds for any engine whose send
  reaches `autoVerdict` at Full access, because no other file reads
  `bot.outbound` (changed: the connector gate of a bot page reads it too.
  That gate is not on the Email app path, so this item still holds. See
  the section "Changes up to `3597bf62b6`", point 11).
- Whether the relay maps an alias to an account id before
  `connectorAccessDecision`. `outboundCallsIn` and `connectorCallsIn` read
  the `account` field (`packages/phone-protocol/src/outbound.ts:148-165`).
  No code that maps an alias was found.
- The bodies of `applyManagedBrokerMessage` and `setManagedBrokerAccess`,
  `prepareConnectionAuthConfigs`, `connectorCardText`,
  `maybeResumeConnectors`, `connectCardSettle` and the merge helpers of the
  Apps page. (changed after v0.1.198: `connectCardSettle` is now read, in
  the section "Changes up to `741b0e8684` (after v0.1.198)", point 2.)
- `server/testing/fake-catalog-service.ts`, `fake-connected-apps.ts`,
  `server/tool-count-limit.ts` and `server/tool-schema-profile.ts` were not
  read. The values of the tool-count cap and of the schema profiles are not
  known here.
- From the update to v0.1.192:
  - The hosted broker. Whether CI deployed the parallel reads of
    `09cc1bf48` between 20:42 and 22:20 (+0530) on 2026-12-01, and whether
    an adopt ran during an `authorize` in that time, is not known. The
    deploy log was not read.
  - Whether a Composio `tools/list` has more than 16 pages. The bridge
    passes the cursor of the engine to the relay. The page size of
    Composio was not checked.
  - `electron/main.mjs`, `src/App.tsx`, `src/components/AppGrantPrompt.tsx`,
    `src/components/SidebarConnectApps.tsx`, `src/components/ChatView.tsx`,
    `src/components/GroupView.tsx`, `src/components/ConnectorCard.refusal.test.ts`
    and `src/locales/en.json` changed in this range. This file cites them.
    Their cited lines may have moved. They were not checked, because this
    update read only the server and the broker.
  - The broker tests were not run. No test covers an adopt during an
    `authorize`.
- The broker itself, beyond the routes that the local server calls and
  `cloudflare/composio-broker/src/index.ts:107-110`, `:297`, `:312-322`,
  `:712-722`.
- The tests named only in the verification notes (section 6).
- Whether a stored `connectorTools` record moves to the person's own Cloud.
  `server/cloud-send-kinds.ts:244-257` does not carry it.
- The file mode of `bots.json`.
- The comment "1-50 item tools array" of `server/connector-verdict.ts:111`:
  no code checks 50.
- Whether the per-bot `toolScope` design
  (`docs/superpowers/specs/2026-09-30-per-bot-tool-scoping-design.md`)
  shipped as written. It is the border of the tool budget.
- From the update to v0.1.187:
  - Whether the Composio listing of each app marks its reads with
    `readOnlyHint`. The connector gate runs a tool with no click only when
    it does (`238f2c67e:server/connector-gate.ts:257`).
  - The server takes the click of a page from the request
    (`238f2c67e:server/routes/bot-page-rpc.ts:106`). A direct HTTP call by
    a person with the "chat" level was not tested.
  - Whether a check on the permission path trusts the server name
    `composio` or `own_apps`. With no bridge, a person's server of that name
    now mounts (`238f2c67e:server/drivers/turn-mcp.ts:44-46`), and the name
    rule reads its tools as Composio tools
    (`238f2c67e:packages/phone-protocol/src/outbound.ts:69`, `:71-72`).
  - `gmail.update_draft` still lists `subject` as required
    (`238f2c67e:server/connector-app-tools.ts:124`), but its text says to
    keep the subject only when the draft has one (`:119`). The effect on a
    reply draft with no subject was not tested.
- From the update to v0.1.190:
  - `server/index.ts` was read only at 10905-10955, 12949 and 14205-14230.
    `server/message-file.ts`, `server/auto-approve.ts`,
    `packages/phone-protocol/src/outbound.ts` and
    `packages/phone-protocol/src/email.ts` were read in ranges.
  - How `imapflow` deletes the old draft on a server without UIDPLUS. A
    plain `EXPUNGE` can also remove other messages of the folder that have
    the `\Deleted` flag. The library was not read.
  - Whether the approval card of an engine below Full access shows the
    paths of `attachments`.
  - The size limits of real SMTP servers. The base64 form of 25 MiB is
    about 33 MiB, but no provider limit was checked.
  - Whether `openMessageFile` refuses hidden or secret folders inside the
    bot's own roots. Only the rule of `openFileSavedSince` was read
    (`54a74441f:server/message-file.ts:552-554`).
  - Whether `EMAIL_TOOLS` JSON divided by 4 is in the band of 0.8 to 1.25
    times 1900. The test was not run.
  - The commit `778262b8f` ("Show a bot's Gmail draft as a card you can
    edit, save or open in Gmail", in v0.1.190) changes the Gmail draft
    path of the Composio app (`server/email-draft-card.ts`,
    `server/host/email-draft-host.ts`). No reader of this update read it,
    so sections 3.8 and 3.9 do not describe it yet.
- From the update to v0.1.193:
  - `server/index.ts` was read only in the diff of `1df9e98ef` and at
    `eb9059671` lines 2770, 6421-6453 and 12003-12008.
    `server/composio.ts`, `composio-session.ts`, `composio-project.ts` and
    `routes/config.ts` were read at `eb9059671` in the changed functions
    only. `server/composio-users.ts`,
    `server/composio-user-choice.ts` and `server/routes/composio-users.ts`
    were read completely.
  - That a bot with apps on and no `connectorTools` gets every app of an
    adopted foreign user. This is derived from the code and was not run.
  - Whether the Composio API keeps a Session's `toolkits.disable` and
    `connected_accounts` as the comment of
    `eb9059671:server/composio-user-choice.ts:94-96` says. The Composio
    documents were not read.
  - The UI of the user switch (`src/`) was not read. So whether the
    window tells the person which apps the bots get after an adopt is not
    known.
  - What happens when a key save adopts a user and `prepareProjectSession`
    then fails. The 400 answer and the writes that stay are derived from
    the order of the code.
- From the update to v0.1.198:
  - The tests of `4dd22cbbb6` and `29501fc6a8` were not run. Only their
    names and the sign-in route test were read.
  - That a local program on the desktop can read the key from
    `GET /api/connectors/composio-sign-in`. This is derived from
    `68e42e6e61:server/request-auth.ts:693-718`, `:794`. Whether a bot's
    shell on the desktop can reach the loopback port of the server was
    not checked. The bot box (`server/bot-box/`) was not read.
  - Whether any path prints a `uak_` or `ak_` key into a log or a turn.
    Only the absence of a redaction shape was checked.
  - The UI files of `4dd22cbbb6` were not read (backend rule). So how
    the page saves the key that the sign-in gives is known only from the
    route comment and from `68e42e6e61:server/routes/config.ts:647-663`.
  - The behaviour of the Composio API (`/cli/create-session`,
    `/org/consumer/project/resolve`, `account_type: "ALL"`). The
    Composio documents were not read.
  - That a guest who signs in moves the owner's bots to the broker in
    the middle of a turn. Derived from the code.
- From the update to v0.1.195:
  - The tests of the four commits were not run. Only their names were
    read.
  - The loss of the `person` entries after a damaged scopes file is
    derived from the code (`26a102f16:server/team-connections.ts:54-76`).
  - Whether the admin portal sends `limits.tiers` at `26a102f16`. The
    release note of v0.1.195 says "Once tiers can be set in the team's
    admin portal". The portal code is not in this repository.
  - Whether `serviceSlugFor` maps each Composio meta tool
    (`COMPOSIO_MULTI_EXECUTE_TOOL`, `COMPOSIO_SEARCH_TOOLS`) to an app that
    a tier can allow. `callRefusal` refuses by name only
    `COMPOSIO_PROXY_EXECUTE` (`26a102f16:server/host/team-connections-host.ts:374`).
  - Whether a role tier holds the built-in Email app. The tier checks are
    in the relay and the card paths, and the Email host has its own
    path (`26a102f16:server/email/host.ts:177-195`).
  - Whether a bot can have an empty model. `ModelSelection.model` is a
    required string (`26a102f16:packages/phone-protocol/src/wire.ts:60`).
    With a model list, `tierAllowsModel` refuses an empty model.
  - That a read-only grant refuses `EMAIL_MOVE_MESSAGES`. This is derived
    from `connectorAccessDecision`
    (`26a102f16:packages/phone-protocol/src/connector-scopes.ts:105`).
    `isReadOnlyAction` was not read.
  - The text of the activity row of a move is in `src/locales/en.json`,
    outside the backend rule. The server sends only the key
    `server.email.moved`.
  - Which engines other than Claude ask for an Email move. Only the
    Claude driver line was read (`26a102f16:server/drivers/claude.ts:777`).

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batches 20, 21 and 22 left notes for this file in their reports. Batch 23
checked each note against the reference at `68e42e6e61`, the tag v0.1.198.
Each line in this section is at `68e42e6e61`. Only the backend was read
(`MEMORY.md`, 2026-12-02). Points 1 to 5 are new in this file. Point 6
lists the notes that this file did not take, and why.

1. **A limited link turn reads the apps and changes nothing.** A bot link
   can bring work from another place of the person, for example from My
   Cloud to this computer. While the person does not let that place run
   commands here, the turn is "limited". One exception: on a server or a
   Cloud, work from a place of the kind "computer" is not limited
   (`server/bot-link/far-side.ts:140-146`).
   - The relay refuses a call of such a turn that changes something
     (`server/index.ts:14202`). `linkAppWriteRefused` treats each app as
     "read" and runs the usual scope check on the call
     (`server/bot-link/far-side.ts:86-89`). The refusal says: "Work from My
     Cloud can only read from connected apps on this computer while running
     commands here is off: this action would change something, so it was
     not done." (`:40`). For a place that is not a Cloud, the text names
     that place (`:62`).
   - The turn cannot ask for an app card. The route
     `POST /api/internal/connectors/request` is on the list of routes that
     a limited turn may not use (`:80`).
   - An engine's ask for a tool of the connected apps or of Email is
     answered at the bot's own level, not at the lower level of the limited
     turn (`:159-164`, `:237-240`). The comment says that the routes of
     these apps refuse such work anything but reads.
   - The rule came in `eea5751fc7` (v0.1.181). In v0.1.198 (`2bd1249da9`,
     #8769) the limit also applies on a server or a Cloud, and the text
     names the place.
   - [`remote-bots.md`](remote-bots.md) and
     [`approval-levels.md`](approval-levels.md) own the link.
2. **The Gmail draft card is a second caller of the app checks.** Since
   v0.1.194 (`350dddf58d`) a person can press Send on the Gmail draft
   card. The press runs `GMAIL_GET_DRAFT` and `GMAIL_SEND_DRAFT` through
   the bot's connected apps, not through the relay
   (`server/host/email-draft-host.ts:1-2`, `:26-58`).
   [`chat-widgets-and-proposals.md`](chat-widgets-and-proposals.md) has the
   whole flow.
   - It runs these checks: the bot's switch and a configured mode
     (`:29`, `:42`), the managed rules (`:43-44`), the scopes and the tool
     grants of the bot (`:45-47`). It runs them again just before the call
     goes out (`:53-56`).
   - On a Team Cloud where each person connects Gmail, the person who
     presses uses the person's own Gmail (`:32-34`).
   - It does not run the role tier check. The relay runs
     `teamConnections.callRefusal` after the managed rules
     (`server/index.ts:14198`). The draft card gets only `rules:
     managedPolicy` (`server/index.ts:11885`). So on a Team Cloud a member
     can send a draft through an app that the member's tier does not allow
     (derived from the code, not run).
   - It writes no decision row. The relay writes one for each allow and
     deny (section 3.9, item 14).
   - Section 9 of this file says that no reader read the draft path of
     v0.1.190 (`778262b8f`). This point covers only the connection of the
     press.
3. **A failed answer of the tool is a typed error** (`350dddf58d`,
   v0.1.194). This changes section 3.8, point 6 (the server reads).
   - `ToolAnswerError` is exported (`server/connected-reads.ts:104`). It
     means "the tool itself answered that it failed, as opposed to the
     relay or Composio failing around it" (`:103`).
   - `toolData` throws it for `successful: false` at the top level of the
     answer (`:145`) and inside a multi-execute result (`:150`). Before
     v0.1.194 the top-level case threw a plain `Error`.
   - So two rules now also see a top-level failure: the "gone" check of a
     Gmail message (`:540`) and the account flag of `SourceError`, which
     says that the named account is the cause (`:544`). An HTTP error of
     the relay is still a plain `Error`, and the read tries again later.
   - The "gone" check reads the English text of Gmail's error with
     regular expressions (`messageGone`, `:108-113`).
4. **Outside text keeps its joiners and the emoji selector**
   (`4a147a4b8b`, v0.1.194). The sanitiser of outside text drops
   characters with no width, but it keeps U+200C, U+200D and U+FE0F,
   because "Persian, Indic and emoji text need them"
   (`server/records-block.ts:7-10`). A marker that a joiner splits is
   found on the text without joiners and cut from the original
   (`:19-45`).
   - This applies to the answers of the apps in an unattended routine
     thread. The relay wraps them with `recordsAnswer`
     (`server/index.ts:14274`), and `recordsText` cleans each text part
     (`server/read-and-draft.ts:99-107`) (section 3.9, item 13).
   - The app events use the same sanitiser (`server/app-events.ts:65`).
     [`automations.md`](automations.md) owns them.
5. **The broker shares its sign-up limit with the hosted MCP link.**
   Section "Changes up to `26a102f16`" says that the broker also serves the
   hosted MCP link. Two facts for this feature:
   - A new link uses the same `REGISTRATION_MODE` and the same
     `REGISTRATION_LIMITER` as a new installation
     (`cloudflare/composio-broker/src/grok-link.ts:59-62`;
     `cloudflare/composio-broker/src/index.ts:439-444`). The limit is 30
     in 60 seconds for one key, and the key is a hash of the IP address
     and the user agent (`cloudflare/composio-broker/wrangler.jsonc:23`)
     (changed after v0.1.198: the key is the address only, see the
     section "Changes up to `741b0e8684` (after v0.1.198)", point 1)
     (changed in v0.1.199: an IPv6 address counts by its /64, and the two
     limits are at `grok-link.ts:60-62` and `index.ts:442-444`. See the
     section "Changes up to `551b3a887f` (v0.1.199 and after)", point 1).
     So new links from one client can delay a new installation from the
     same client for up to a minute (derived, not run).
   - The server takes the link address from `OMB_COMPOSIO_BROKER_URL`,
     the same variable as the managed broker. It needs no broker token.
     When the managed broker is off, the link is off too
     (`server/grok-link.ts:92-95`).
   - [`mcp-server.md`](mcp-server.md) owns the link.
6. **Notes that this file did not take:**
   - The check of the MCP server list of a bot against
     `MAX_MCP_SERVERS_TOTAL` (`server/routes/bot-patch.ts:424-425`,
     `server/routes/bots-create.ts:179`; the note gave `:400-401` and
     `:175` at `26a102f16`). The list names the person's own MCP servers,
     not the connected apps. [`custom-mcp-servers.md`](custom-mcp-servers.md)
     owns it.
   - The outbound hold of a send through an app is in the server, so it
     applies to every engine. Section 3.9, item 11 already says this.
   - The inventory counter and the "pending" answer of v0.1.196 are in
     the section "Changes up to `2bd09a761d` (v0.1.197)". The files
     `server/connected-reads.ts` and `server/composio-inventory-cache.ts`
     do not change in `2bd09a761d..68e42e6e61`.

Problems of section 5 of `changelog.md`:

- "A secret or an access right in the wrong place": point 2 (a second
  copy of the app checks, with no tier check and no decision row). Point 1
  answers this problem for the link.
- "Sign-in to an engine, and engine CLIs that change": point 3. The
  answer shape and the error text of an outside service decide how a read
  fails.

Lines of this file that moved, from the citations of the newest sections
to `68e42e6e61`:

| Cite | Line at `68e42e6e61` |
|---|---|
| The relay route (`server/index.ts:14106-14276` at `26a102f16`) | starts at `:14105` |
| The scope and tier check, the link check | `:14198`, `:14202` |
| The outbound hold (section 3.9, item 11) | `:14216-14223` |
| The checks just before dispatch (section 3.9, item 12) | `:14239-14262` |
| The records wrap of a confined thread (section 3.9, item 13) | `:14274`; `server/read-and-draft.ts:99-110` |
| The check of a grant that widens (`server/routes/bot-patch.ts:621-657` at `96ff84455`) | `:689-726` |

## Changes up to `741b0e8684` (after v0.1.198)

This section reads three owned commits of batch 24. Each line is at
`741b0e8684` (2026-12-07, `main` of the reference project), unless it has
another commit as a prefix. `git tag --contains` gives no tag for the
three commits, and the tag v0.1.198 (`68e42e6e61`) does not contain them.
So no release has them yet. Only the backend was read (`MEMORY.md`,
2026-12-02).

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| The broker counts new installations and new hosted links by the address of the caller only, not by the address and the user agent | `f3d952b8d1` (#8539) | `cloudflare/composio-broker/src/index.ts:439-445`; `cloudflare/composio-broker/src/grok-link.ts:59-64` | the batch 23 section, point 5 |
| When an app connects, a routine question that names the app stops waiting, once each app that it names is connected | `7b94f66a10` (#8839), its connect-card part | `server/host/connect-card-settle.ts:47-105`; `server/composio.ts:1000`; `server/index.ts:11436` | 3.6 (point 9), 3.7 (point 6), section 9 |
| The list of published sites shows a site once when the folders of several bots hold it | `f5983d4a0b` (#8619) | `server/host/published-apps.ts` | none (point 3) |

**Special terms of this section:**

- **Routine question:** a line of an automation run that asks the person
  something. The line has the mark `automation.needsYou`, and its chat
  shows under "Needs you" while the mark is there.
  [`automations.md`](automations.md) owns these lines.
- **Settle:** the server removes the mark `needsYou` from a routine
  question, or it sets an open connector card to `connected`.

1. **The sign-up limit of the broker counts by address only**
   (`f3d952b8d1`, "key registration limits on the caller's address, not
   its User-Agent").
   - Before: the key of `REGISTRATION_LIMITER` was a hash of the header
     `cf-connecting-ip` and the user agent. The caller writes its own user
     agent. So a caller that sent a new user agent with each request got a
     new bucket each time, and the limit never held. The commit text says
     that registration "is open, and every accepted request writes an
     installation row and mints a bearer token that reaches the shared
     Composio project."
   - Now the key is the address alone, at the two places that use the
     limit:
     1. `POST /v1/installations` (`register`,
        `cloudflare/composio-broker/src/index.ts:439-455`). The key is at
        `:442`, and a refusal is 429 "too many registration attempts"
        (`:443-445`).
     2. A new hosted MCP link (the branch for a new link,
        `cloudflare/composio-broker/src/grok-link.ts:58-70`). The key is at
        `:61`, and a refusal is 429 "too many new links" with
        `retry-after: 60` (`:62-64`).
   - The comment at both places: "a caller writes its own User-Agent, so a
     rotating one would mint a fresh bucket per request"
     (`cloudflare/composio-broker/src/index.ts:441`, `grok-link.ts:60`)
     (changed in v0.1.199: these comments are removed. The same rule is
     now in the doc comment of `registrationKey`,
     `cloudflare/composio-broker/src/common.ts:76-77`).
     The limit stays 30 in 60 seconds
     (`cloudflare/composio-broker/wrangler.jsonc:23`).
   - The new test makes two registrations from one address with two user
     agents. The first gets 201 and the second gets 429
     (`cloudflare/composio-broker/src/index.test.ts:18-33`). The test was
     not run.
   - A request with no `cf-connecting-ip` counts under the one key
     `"unknown"`, the same for all such callers (`index.ts:442`).
   - **The callers of the app do not change** (derived from the code).
     The desktop, a Cloud home and each member of a Team Cloud register
     with `ensureManagedComposioCredentials`
     (`electron/managed-composio.mjs:89-95`;
     `server/cloud-connected-apps.ts:163`; `server/team-connections.ts:334`).
     That request sets only `content-type`, no user agent of its own
     (`electron/managed-composio.mjs:91-93`). So these callers already had
     one bucket for each address. Each member of one Team Cloud registers
     from the address of that Cloud, so 30 new members in one minute is
     the limit for one Cloud, before and after.
   - **IPv6 is still open** (derived, not run). The relay of the reference
     counts an IPv6 client by its /64, "because one client is routinely
     given a whole /64 and could rotate within it"
     (`relay/src/limits.ts:20-26`). The commit text says that the relay
     "already takes this line". The broker uses the full address
     (`cloudflare/composio-broker/src/index.ts:442`). So a caller with an
     IPv6 /64 can still get a new bucket for each address of its /64
     (changed in v0.1.199: this is no longer true. The broker now counts
     an IPv6 caller by its /64. See the section "Changes up to
     `551b3a887f` (v0.1.199 and after)", point 1).
   - **When it is live.** No release has the commit. CI deploys the broker
     after each push to `main` (`cloudflare/composio-broker/README.md:18`).
     So the hosted broker can have the fix before a release note names it
     (derived. The deploy log was not read.).
   - [`mcp-server.md`](mcp-server.md) owns the hosted link. The fact that
     new links and new installations share one limit (the batch 23
     section, point 5) stays true: one address now has one bucket for
     both.
   - Problems of section 5 of `changelog.md`: "A secret or an access right
     in the wrong place". Each accepted registration gives a bearer token
     for the shared Composio project of the reference. The limit now holds
     for IPv4 callers. For IPv6 it holds only per address (derived)
     (changed in v0.1.199: for IPv6 it now holds for each /64. See the
     section "Changes up to `551b3a887f` (v0.1.199 and after)").
2. **A connection settles a routine question that names the app**
   (`7b94f66a10`, "Clear an automation's stale Needs you question once a
   later run has nothing new or its apps connect"). This point has only
   the connect-card part. The quiet-run part, the held questions of a busy
   chat and the refresh of "Needs you" are in
   [`automations.md`](automations.md).
   - **Before.** When an app connected, `settleOpenConnectCards` set each
     older open connector card of the same app and account of the last
     week to `connected`, and resumed the turns that waited on them
     (`server/host/connect-card-settle.ts:26-45`). MCP sign-in cards are
     skipped (`:36`). A routine question asks in words, with no card, so
     it stayed under "Needs you" after the person connected the app.
   - **The two moments** (`createConnectCardSettle`, `:88-106`):
     1. The card status route finds the app connected. It resumes the
        turn and calls `card(slug, alias)` (`server/index.ts:14705`).
     2. A read `GET /api/connectors?services=…` calls `services(status)`
        (`server/index.ts:14646`). For each app of the answer that is
        connected, it settles the cards, and then it settles the routine
        questions once for all those apps (`connect-card-settle.ts:98-104`).
        The Apps page sends this read every 5 s for 2 minutes after a
        Connect (section 3.7, point 6). The card part of this moment came
        on 2026-11-12 (`6c6591f5ae`). Only the routine part is new.
   - **`settleRoutineAppAsks`** (`connect-card-settle.ts:51-84`) does these
     steps:
     1. It builds one pattern for the label and one for the slug of each
        of the 24 curated apps (`CURATED_APPS`, `server/composio.ts:1000`,
        from the list at `:937-998`). A pattern is a whole word in any
        letter case (`connect-card-settle.ts:47-48`, `:55-56`). The test
        "Check the gmailbox export" does not match Gmail
        (`server/host/connect-card-settle.test.ts:108-114`).
     2. It takes each routine question of the last week: a bot text line
        with `needsYou` true and no `copyOf` (`:49`, `:54`, `:57-61`). The
        week is `NEEDS_YOU_WINDOW_MS` (`shared/today.ts:66`).
        `threadsWithCardsSince` finds the threads of these lines too,
        through the index `messages_routine_asks`
        (`server/message-db.ts:28`, `:559-567`).
     3. It also takes the questions that a busy chat holds and has not
        written yet (`held.asks()`, `connect-card-settle.ts:62-65`;
        `server/automation-reports.ts:397`).
     4. It keeps a question only when it names one of the apps that just
        connected (`connect-card-settle.ts:60`, `:64`).
     5. It reads the status of each app that a kept question names, in one
        call (`:67`). The host reads `composio.connectionStatus` and drops
        each app that is `person` on a Team Cloud
        (`teamConnections.personApps()`, `server/index.ts:11436`). A
        person's own connection is not read here.
     6. It settles each question whose every named app is connected: it
        removes `needsYou` and keeps the rest of the `automation` record
        (`connect-card-settle.ts:68-76`). A held question gets
        `settle(runId)` (`:77-80`; `server/automation-reports.ts:405`). A
        held question that its chat wrote during the status read is
        settled where it now is (`connect-card-settle.ts:81-82`).
   - **It does not block the route.** The call is `void …catch(…)`, and a
     failure only logs "[connect] could not settle automation questions:"
     (`:90-92`). The status read has the time limits of section 3.3: 30 s
     on the broker (`server/composio.ts:184`), 15 s for the Session
     toolkits (`:740`).
   - **What follows from the code** (derived, not run):
     1. **A word, not a link.** The server does not know which app a
        question waits for. Each routine question of the last week that
        names a curated app as a whole word is settled when that app reads
        as connected, also when the question is about something else, for
        example "Which Slack channel should I post to?". Some labels are
        ordinary words: "Linear", "Notion", "Sentry" (`server/composio.ts:937-998`).
     2. **An app, not an account.** An app is connected when any of its
        accounts is active (`server/composio.ts:767`). A question about a
        second account that expired is settled while the first account is
        active.
     3. **Each read, not only a new connection.** Moment 2 runs at each
        read that names a connected app. A question that also names an app
        that is not connected stays open, so each poll of the Apps page
        reads the status again: up to 24 more reads of Composio in 2
        minutes.
     4. **Two settles at once** can patch one question two times. The
        patch only removes the mark, so the end state is the same.
     5. **Only 24 apps.** A question that names another app of the
        catalog, the Email app, a custom MCP server, the posting service
        or a hosted app (`hosted-app-connections.md`) is not settled by a
        connection. The quiet-run part of the same commit can still settle
        it ([`automations.md`](automations.md)).
     6. **GitHub.** "GitHub" is a curated label. A question about the
        GitHub CLI sign-in ([`github-sign-in.md`](github-sign-in.md)) is
        settled when the Composio GitHub app reads as connected.
   - The tests of the routine part are
     `server/host/connect-card-settle.test.ts:79-145`, six tests: a
     question with all apps connected, a question with one app missing,
     the whole-word rule, a held question, a held question written during
     the read, and both moments. They were not run.
   - Problems of section 5 of `changelog.md`:
     - "A turn or a wait that does not end": a routine question stayed
       under "Needs you" after its apps connected. Fixed in part (only the
       24 curated apps, and by word).
     - "The same work done or delivered two times, or lost": a question
       about another subject can lose its "Needs you" mark when an app
       that it names connects (item 1).
3. **The list of published sites** (`f5983d4a0b`). The commit changes
   `server/host/published-apps.ts`, the list of the page "Published apps",
   and its test. A Netlify site whose record is in a folder that several
   bots use now shows once, under the bot whose own conversation holds the
   record. A delete forgets the scans of all bots
   (`server/host/published-apps.ts:129`, `:159`, `:163`, `:226-229`). This
   is not a connected app. This file does not describe it further.
4. **Notes of batch 23, checked at `741b0e8684`.**
   - The tier check of a member refuses `COMPOSIO_PROXY_EXECUTE` by its
     name before it checks the app of the same call
     (`server/host/team-connections-host.ts:373-377`). This makes item 1 of
     "Where a refusal comes" in point 2 of the section "Changes up to
     `26a102f16` (v0.1.195)" more exact.
   - The Composio key is not one of the values that the Vault masks in a
     bot's text. `secretValuesFor` lists the GitHub tokens, the logins, the
     password managers and the saved secrets only
     (`server/vault-store.ts:592-602`). The redaction lists have the shape
     `bak_` only (`shared/redact.ts:38`). P1639 stays needed.
   - The sign-in route of point 4 of the section "Changes up to
     `68e42e6e61` (v0.1.198)" is still not on the list of GETs that need
     the desktop owner header (`server/request-auth.ts:702-727`, checked
     at `:803`). Point 11 of that section and point 27 of section 8 stay
     true.
5. **Not verified for this section.**
   - That Cloudflare always sets `cf-connecting-ip` for a request to the
     Worker, and how its rate limit of the kind `simple` counts across its
     locations. The documents of Cloudflare were not read.
   - Whether the hosted broker runs `f3d952b8d1` now. The deploy log was
     not read.
   - The effects 1 to 6 of point 2 were derived from the code. No test of
     the reference covers a question about another subject, a second
     account or a non-curated app.
   - `server/automation-reports.ts` and `server/host/person-waits.ts` were
     read only in the diff of `7b94f66a10`.
6. **Lines of this file that moved** from `68e42e6e61` to `741b0e8684`:

   | File | Old line (at `68e42e6e61`) | Line at `741b0e8684` |
   |---|---|---|
   | `server/request-auth.ts` | `mutatingPublicRoute` `:693-718` (also cited as `:693-720`), the list comment `:701-702`, the check `:794` | `:702-727`, `:711`, `:803`. A line from 338 to 413 is 5 higher, from 414 to 576 is 6 higher, and from 579 is 9 higher |
   | `server/config.ts` | the `personal` field `:327-328`, `:427` | `:328-329`, `:428`. A line from 33 to 510 is 1 higher, a line from 514 to 669 is 1 smaller, and a line from 671 does not move |
   | `cloudflare/composio-broker/src/index.ts` | `register` `:439-444`; a line after `:441`, for example the link routes `:840-842` and the sweep `:892` | `:439-445`; 1 higher: `:841-843`, `:893` |
   | `cloudflare/composio-broker/src/grok-link.ts` | the limit `:59-62` | `:59-64` |
   | `server/index.ts` | a line from 452 to 8077 | 1 smaller, and 2 smaller from 5298 to 5309. For example the managed refusal `:1499` is `:1498`, and the tier refusal `:7493` is `:7492` |
   | `server/index.ts` | a line from 8078 | does not move. `:11436`, `:11885` and `:12182` change in place |
   | `server/composio.ts` | each line | does not move. `:1000` is new |

## Changes up to `551b3a887f` (v0.1.199 and after)

This section reads three owned commits of batch 25. Each line is at
`551b3a887f` (2026-12-08, `main` of the reference project), unless it has
another commit as a prefix. The tag v0.1.199 (`e096d48b4c`) contains
`016ad5873d` and `96bbe8b7ef`. `git tag --contains 68d1b50d7e` gives no
tag, so no release has that commit yet. Only the backend was read
(`MEMORY.md`, 2026-12-02).

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| The broker counts an IPv6 caller of its sign-up limit by the /64 of the address. One helper makes the key for both limits | `016ad5873d` (#8626), its broker part (v0.1.199) | `cloudflare/composio-broker/src/common.ts:76-92`; `cloudflare/composio-broker/src/index.ts:442-444`; `cloudflare/composio-broker/src/grok-link.ts:60-62` | the batch 23 section, point 5; the batch 24 section, point 1 |
| The idle sweep of the broker turns off a shared app trigger when each installation that uses it is idle | `68d1b50d7e` (#9014) (after v0.1.199) | `cloudflare/composio-broker/src/app-events.ts:577-603` | none (point 2) |
| The broker tests wait by wall clock, not by a count of event-loop turns | `96bbe8b7ef` (#9046) (v0.1.199) | `cloudflare/composio-broker/src/app-events.test.ts:65` | none (point 3) |

1. **The sign-up limit of the broker counts an IPv6 caller by its /64**
   (`016ad5873d`, "broker rate limit by /64"). The commit text says: "Key
   on the address alone, an IPv6 one cut to its /64, in one helper both
   routes share."
   - **The helper.** `registrationKey(request)` reads the header
     `cf-connecting-ip`, or `"unknown"` when the header is missing. It
     makes a bucket from the address and returns the SHA-256 of the
     bucket (`cloudflare/composio-broker/src/common.ts:78-80`). Its doc
     comment keeps the rule of `f3d952b8d1`: the key is "never a header
     the caller chooses, such as its User-Agent" (`:76-77`).
   - **The bucket** (`addressBucket`, `common.ts:82-92`):
     1. An address with no `:` is IPv4. The bucket is the address
        (`:83`).
     2. An address of the form `::ffff:a.b.c.d` is an IPv4 address in
        IPv6 form. The bucket is the IPv4 address (`:84-85`).
     3. Another address is expanded to eight groups. The bucket is the
        first four groups with no leading zeros, and `::/64` after them
        (`:86-91`). So each spelling of one address, and each address of
        one /64, gives the same bucket.
     4. A value that does not expand to eight groups of hex digits stays
        as it is (`:90`).
   - **The two callers.** The old inline key (a hash of the first 512
     characters of the address) and its comment are removed from both
     callers:
     1. `POST /v1/installations` (`register`,
        `cloudflare/composio-broker/src/index.ts:440-452`). The limit is
        at `:442-444`. A refusal is still 429 "too many registration
        attempts".
     2. A new hosted MCP link (the branch for a new link,
        `cloudflare/composio-broker/src/grok-link.ts:58-66`). The limit
        is at `:60-62`. A refusal is still 429 "too many new links" with
        `retry-after: 60`.
   - The limit stays 30 in 60 seconds
     (`cloudflare/composio-broker/wrangler.jsonc:23`). New links and new
     installations still share one bucket for each address or /64.
   - **The tests** (`cloudflare/composio-broker/src/common.test.ts:9-25`,
     not run):
     1. One address gets the same key with two user agents (`:9`).
     2. Each address of one /64 gets one key in any spelling, and another
        /64 gets its own key (`:14`).
     3. An IPv4-mapped address gets the key of the IPv4 address, and all
        requests with no header share one key (`:21`).
   - **What this corrects.** Point 1 of the section "Changes up to
     `741b0e8684` (after v0.1.198)" said "IPv6 is still open". That is
     no longer true for an address that Cloudflare sends in
     `cf-connecting-ip` (derived, not run). The caller of the app does
     not change: the desktop, a Cloud home and each member of a Team
     Cloud register as before (point 1 of that section).
   - **Two copies of the /64 rule.** The relay has its own rule
     (`relay/src/limits.ts:20-27`). The two copies are not the same
     (derived from the code):
     - The relay removes a zone suffix after `%` (`:30`). The broker
       does not, so an address with a zone stays as it is.
     - The relay reads an IPv4 tail in any IPv6 form (`:31-35`). The
       broker reads only the form `::ffff:a.b.c.d`.
     `cf-connecting-ip` probably never has these forms (section "Not
     verified" below).
   - **When it is live.** The tag v0.1.199 has the commit. CI deploys the
     broker after each push to `main`
     (`cloudflare/composio-broker/README.md:18`). The deploy log was not
     read.
   - The other parts of `016ad5873d` are not in this file. The secrets in
     the arguments of a Codex config belong to the engine pages. The new
     check on `GET /api/mcp/servers`
     is in [`security-model.md`](security-model.md).
   - Problems of section 5 of `changelog.md`: "A secret or an access right
     in the wrong place" (v0.1.198 and v0.1.199). Each accepted
     registration gives a bearer token for the shared Composio project of
     the reference. The limit now holds for each IPv4 address and for each
     IPv6 /64.
2. **The idle sweep of app triggers** (`68d1b50d7e`). The app events are
   in [`automations.md`](automations.md), not in this file. One fact for
   this file: the hourly run of the broker turns off at Composio each
   trigger of an installation that did not poll for 14 days
   (`SWEEP_AFTER_MS`, `cloudflare/composio-broker/src/app-events.ts:25`;
   `sweepIdleInstallations`, `:577-603`). Before the fix, a trigger that
   a desktop and its Cloud shared stayed on after both stopped polling,
   because a sweep sets `swept_at` and never `disabled_at`. Now the
   sweep counts another installation only when it polled in the same 14
   days (`:584-586`). The new test is at
   `cloudflare/composio-broker/src/app-events.test.ts:553-577` (not run).
   No theme of section 5 of `changelog.md` names this fix. It stops
   deliveries that nobody reads.
3. **The broker tests wait by wall clock** (`96bbe8b7ef`). A helper
   `untilReal(done, failure)` waits up to 10 s by `performance.now()`
   (`cloudflare/composio-broker/src/app-events.test.ts:65`). It replaces
   fixed counts of `setImmediate` turns (1000 and 20). No behaviour
   changes. Problem of section 5 of `changelog.md`: "Tests that fail by
   chance, and a red main branch" (v0.1.199).
4. **Commits of other readers that change files that this file cites.**
   These were read only in their diffs, for the lines:
   - `2501e7f04d` (#8981) moves the connector routes from
     `server/index.ts` to `server/routes/connectors.ts`, with no change of
     behaviour. The status read and `services(status)` are at
     `server/routes/connectors.ts:70-71`. The authorize route and its
     managed refusal are at `:74-81`. The card routes start at `:105`:
     the admin check at `:122-123`, the managed refusal at `:124-125`, and
     the resume and `card(slug, alias)` at `:161-162`.
   - `016ad5873d` adds `GET /api/mcp/servers` to the list of GETs that
     need the desktop owner header (`server/request-auth.ts:711-714`).
     `/api/connectors/composio-sign-in` is still not on that list
     (`:702-731`, checked at `:805`). So point 11 of the section "Changes
     up to `68e42e6e61` (v0.1.198)" and point 27 of section 8 stay true.
   - `bfefcb28e6` (#8996) changes `server/connector-proxy.ts` (a front
     for the tool list). `379ab3015c` (#8941) lets a routine keep its mail
     and calendar reads on one named account
     (`server/connected-reads.ts`). Their owners read them. This file did
     not read them in full. (See point 7 for the part of `379ab3015c` that
     changes how a routine names a connected account.)
   - These files do not change in `741b0e8684..551b3a887f`:
     `server/composio.ts`, `server/host/connect-card-settle.ts` and its
     test, `server/vault-store.ts`, `shared/redact.ts`,
     `server/composio-sign-in.ts`, `server/routes/composio-users.ts`,
     `server/meetings/routes.ts`, `server/chat-apps-mcp.ts`,
     `relay/src/limits.ts`, `cloudflare/composio-broker/wrangler.jsonc`
     and `cloudflare/composio-broker/src/index.test.ts`.
5. **Not verified for this section.**
   - That `cf-connecting-ip` never has a zone suffix or an IPv4 tail in
     a form other than `::ffff:`. The documents of Cloudflare were not
     read. For such a value the broker uses the full string as the
     bucket (derived).
   - Whether the hosted broker runs `016ad5873d` and `68d1b50d7e` now.
     The deploy log was not read.
   - No test of the reference was run.
6. **Lines of this file that moved** from `741b0e8684` to `551b3a887f`:

   | File | Old line (at `741b0e8684`) | Line at `551b3a887f` |
   |---|---|---|
   | `cloudflare/composio-broker/src/index.ts` | `register` `:439-455`, the key `:442`, the refusal `:443-445`, the comment `:441`; the redirect `:836`, the link routes `:841-843`, the sweep `:893` | `:440-452`, the limit `:442-444`, the comment is removed; `:835`, `:840-842`, `:892`. A line after `:445` is 1 smaller |
   | `cloudflare/composio-broker/src/grok-link.ts` | the branch for a new link `:58-70`, the key `:61`, the refusal `:62-64` | `:58-66`, the limit `:60-62` |
   | `server/request-auth.ts` | `mutatingPublicRoute` `:702-727`, the list comment `:711`, the check `:803` | `:702-731`, `:711-712`, `:805` |
   | `server/index.ts` | the connector routes `:14646`, `:14651`, `:14673-14674`, `:14705` | `server/routes/connectors.ts:70-71`, `:77`, `:122-125`, `:161-162` |
   | `server/index.ts` | `:11436` (the settle and `personApps()`), `:11885`, `:12002` | `:11435`, `:11884`, `:12001` |
   | `server/index.ts` | the relay route `:14105`, `:14198`, `:14202`, `:14218`, `:14274` | `:14158`, `:14250`, `:14254`, `:14270`, `:14326` |
   | `server/index.ts` | the managed refusal `:1498`, the tier refusal `:7492` | `:1497`, `:7491` |

7. **A checked routine names one connected account for each app**
   (`379ab3015c`, #8941, in v0.1.199). The reader of
   [`automations.md`](automations.md) read this commit. The lead of batch
   25 checked these lines.
   - A routine with mail or calendar checks keeps one account id for each
     of Gmail, Outlook and Google Calendar (`accounts`). `pickAccount`
     uses the chosen account, else the account that the checks read last,
     else the newest usable account. A chosen account that is signed out
     or outside the bot's limit is refused, and the checks read nothing
     in its place (`server/host/routine-checks.ts:108-114`). A chosen
     account that is not in the account list counts as no choice
     (`:111-113`).
   - A new gate refuses a call of a checked run that names no account or
     another account. `wrongAccountCall` finds the first such call. An
     alias of the account also passes (`server/read-and-draft.ts:61-73`).
     `accountRefusal` returns a text that names the account id to use
     (`server/host/proactive.ts:302-311`). The relay route of connected
     apps runs it before the read-and-draft fence and before the scope
     checks (`server/index.ts:14248-14250`).
   - The gate holds only the run's own conversation (`proactive.ts:304`).
     A workbench or proxy call names no app, so this gate does not check
     it (`read-and-draft.ts:58-60`).
   - Tool names are now matched in upper case, in the fence and in the
     gate (`server/read-and-draft.ts:56`, `:70-73`). So a lower-case read
     passes the fence as the upper-case name does. Whether Composio takes
     a lower-case tool name was not checked.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

This section reads four owned commits of batch 26. Each line is at
`3597bf62b6` (2026-12-10, the tag v0.1.201), unless it has another commit
as a prefix. The tag v0.1.200 contains `d60a95ba58` and `8a0971f7ff`. The
tag v0.1.201 contains `3d05444ccd` and `1b9ba67698`. Only the backend was
read (`MEMORY.md`, 2026-12-02). For `1b9ba67698`, this update read
`electron/managed-composio.mjs` only because the server imports its
address check.

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| A new Session never lets a bot remove a connection, for each Composio user | `3d05444ccd` (#9286) (v0.1.201) | `server/composio-session.ts:183-184`; `cloudflare/composio-broker/src/index.ts:194-195` | 3.2 (point 2); 3.5 (point 5); the `eb9059671` table and its point on Sessions; the `68e42e6e61` section, point 6 (point 1 here) |
| The old address and the new address of the managed broker are one service. A stored token of the old address is kept | `1b9ba67698` (#9265) (v0.1.201) | `electron/managed-composio.mjs:6`, `:9-15`; `server/cloud-connected-apps.ts:83`; `server/team-connections.ts:222-226` | 3.1 (point 9); section 8 (point 7) (point 2 here) |
| A person can tag up to 5 connected apps with @ in one message. The bot gets a note to use those apps first, for that message only | `d60a95ba58` (#9082) (v0.1.200) | `shared/app-mentions.ts:1-10`; `server/system-prompt.ts:284-296`; `server/routes/bot-messages.ts:256-257`, `:439`; `server/index.ts:7042` | none. A new fact (point 3 here) |
| A list argument that a bot sends as JSON text gets the same fit of each item as a real list | `8a0971f7ff` (#9034) (v0.1.200) | `server/connector-arguments.ts:81-86` | none (point 4 here) |
| The bridge frees the body of each answer that it refuses: an HTTP error and a reply over 20 MB. It still takes the upstream `mcp-session-id` from a refused answer | `0db1c787b2` (#9035) (v0.1.200) | `server/connector-proxy.ts:90-110`, `:131-152`; test `server/connector-response-lifetime.test.ts:23-56` | 3.5 (point 7) (point 10 here) |
| A routine script never calls a Composio meta tool or a connection card, also when the person approved it for each app | `7d819b013f` (#9331) (v0.1.201) | `server/routine-script-globals.ts:39-47`, `:68-76`; `server/routine-script.ts:108`; `server/routine-script-runner.ts:83-106` | section 1 ("Meta tools") (point 9 here) |

1. **A bot can no longer remove a connection** (`3d05444ccd`, "Composio:
   bots can no longer remove an app's connection"). Before this commit,
   only a Session of a foreign user had `enable_connection_removal:
   false`. A Session of a user that the app made had `true`, on the
   server and in the broker
   (`551b3a887f:server/composio-session.ts:184`;
   `551b3a887f:cloudflare/composio-broker/src/index.ts:194`).
   - **Now.** `createProjectSession` sends `enable_connection_removal:
     false` for each user (`server/composio-session.ts:184`). The broker
     sends the same, with the comment "Bots never remove a connection; a
     person does, from Apps"
     (`cloudflare/composio-broker/src/index.ts:194-195`). The comment on
     the server still names only "the person's own Composio user"
     (`server/composio-session.ts:183`). It is now narrower than the code.
   - **The path that the flag closes.** The bridge shows a card only for
     the actions `add`, `connect` and `initiate`
     (`server/connector-proxy.ts:196-197`). Each other action of
     `*_MANAGE_CONNECTIONS` goes on to the relay and to Composio
     (`:356-391`). The relay reads `*_MANAGE_CONNECTIONS` as a
     passthrough with no app call (`server/connector-verdict.ts:101-104`),
     so no grant check, no sending rule and no outbound hold applies to it
     (derived, not run). So before v0.1.201 a bot could ask Composio to
     remove an account of an app that the app made. Composio's own flag
     was the only stop (derived, not run). Which removal action Composio
     offers was not checked.
   - **An old Session is still reused.** The server keeps the Session id
     in `config.json` (`composio.sessionId`, `server/config.ts:329`). It
     reuses the Session when the multi-account echo, the auth configs and
     the account limits agree (`server/composio-session.ts:169-172`,
     `:255-263`, `:344-351`). The limits signature is `""` for a user
     with no exclusions (`server/composio-user-choice.ts:118-135`). The
     Session echo has no `manage_connections` field
     (`server/composio-session.ts:26-38`), so the server cannot see the
     flag of an old Session. The broker keeps the Session id in its
     database row (`session_id`, `cloudflare/composio-broker/src/index.ts:62`).
     `sessionReady`, `heldSession` and `verifySession` check the
     multi-account echo, the auth configs and the user, not the flag
     (`:293-296`, `:358-366`, `:401-430`). So a Session made before
     v0.1.201 keeps `enable_connection_removal: true` until a limit or an
     auth config changes (derived, not run). The commit title says that
     bots "can no longer" remove a connection. For such a Session that is
     not true yet.
   - **Tests.** `server/composio-users.test.ts:530-535` and
     `server/composio.test.ts:771-775` check the new request. No test
     checks the reuse of an old Session.
   - Problems of section 5 of `changelog.md`: "A secret or an access
     right in the wrong place" (a bot could remove an account) and "The
     approval model changed" (a removal had no card). The fix holds only
     for new Sessions.
2. **The managed broker keeps its old address as the same service**
   (`1b9ba67698`, "Cloud: keep the connected-apps installation across
   the service's address change").
   - **The fault.** v0.1.194 (`6a8becb46a`) changed the address of the
     managed broker (`electron/managed-composio.mjs:4`). A token is kept
     only for the broker that issued it. So a Cloud home with a token of
     the old address read its file as "none" and registered a new
     installation. The registration writes over
     `connected-apps-installation.json`
     (`server/cloud-connected-apps.ts:83`, `:163-172`). The accounts of
     the old installation stay on the broker, but the home lost its token
     for them (derived, not run). On a Team Cloud, `apps()` gave an empty
     list of people when the stored address was not the current one. The
     next write of `people-connections/apps.json` then kept only the new
     member (`551b3a887f:server/team-connections.ts:222-227`, derived,
     not run). This was in v0.1.194 to v0.1.200.
   - **The fix.** `sameManagedComposioBroker(issuedBy, current)` reads
     each address of `EARLIER_MANAGED_COMPOSIO_BROKER_URLS` as the
     current default address (`electron/managed-composio.mjs:6`, `:9-15`).
     The comment says: "a token goes only to the service that issued it;
     the service's own addresses are one service" (`:8`).
     `readStored` uses it (`server/cloud-connected-apps.ts:83`), and so
     does `apps()`, which now returns the file with the current address
     (`server/team-connections.ts:222-226`). A token of another broker
     still reads as "none".
   - **What the fix does not do.** A home that already registered again
     has the new file. The fix does not find the old installation. The
     Cloud home file keeps the old address until the next registration,
     because a held token causes no write
     (`server/cloud-connected-apps.ts:160-172`).
   - **Tests.** `server/cloud-connected-apps.test.ts:237-256` and
     `:441-471`.
   - Problems of section 5 of `changelog.md`: "A file written over after
     a failed read" (a valid file read as "none", then written over) and
     "State lost at a restart". The address change of v0.1.194 needed
     this follow-up fix seven releases later.
3. **The @ tag of a connected app** (`d60a95ba58`, v0.1.200).
   - **The route.** `POST` of a bot message takes `apps`, a list of at
     most 5 slugs. Each slug matches `^[a-z0-9][a-z0-9_-]{0,63}$`, and
     the list loses its duplicates (`shared/app-mentions.ts:2`, `:5-10`).
     A bad list gives 400 (`server/routes/bot-messages.ts:256-257`). The
     route passes the list only when the send is not a button press and
     not an app message (`:439`).
   - **The note.** `appMentionPrompt` puts a line before the text of the
     user turn: "The person tagged a connected app in this message. For
     this message, use its tools first". For Gmail and Google Calendar it
     names their own tools. For another slug it says "find its tools with
     COMPOSIO_SEARCH_TOOLS (toolkit <slug>)"
     (`server/system-prompt.ts:284-296`). The label of an unknown slug
     comes from the slug (`:298-303`). The note goes into the queued
     prompt and into the started turn (`server/index.ts:7042`, `:7051`).
   - **Access does not change.** The server checks only the shape of the
     slugs. It does not check that the app is connected, that the bot has
     a grant for it, or that the bot has connected apps at all. The relay
     still checks each call (section 3.9). So the tag changes the order in
     which a bot tries its tools, not what it can reach, and not the
     approval of a call (derived, not run).
   - **Two small gaps.** The Gmail line names `gmail.create_draft` and
     `gmail.update_draft` also for a bot that may only read, and it leaves
     out the draft note of the system prompt ("Draft requests never
     authorize sending", `server/system-prompt.ts:261`). A slug with
     hyphens becomes words of the label, but only the sender's own words
     reach the note.
   - **Tests.** `server/index.test.ts:10050-10104`,
     `server/routes/bot-messages.test.ts:1093-1113` and
     `server/system-prompt.test.ts:754-772`.
4. **A JSON-encoded list gets the fit of each item** (`8a0971f7ff`,
   v0.1.200). When a bot sends a list argument as JSON text, `coerce`
   now parses it and fits the parsed list with the same rules as a real
   list (`server/connector-arguments.ts:81-86`). Before, each item got
   only the fit of its own type, so a string item was not wrapped as
   `{"<field>": …}`. The `changed` note names only "from text to a list".
   The wrap of each item is not named, because the inner call gets a new
   list (`:85`). No access changes. The tests are
   `server/connector-arguments.test.ts:52-76` and
   `server/connector-proxy.test.ts:849-887`.
5. **Batch 25 notes, checked at `3597bf62b6`.**
   - The account pin of a checked routine (point 7 of the section
     "Changes up to `551b3a887f` (v0.1.199 and after)"): already in this
     file. `server/read-and-draft.ts` and `server/host/proactive.ts:302`
     do not move. One line is corrected: `mayRead` is
     `server/read-and-draft.ts:70-73`, not `:70-74`. The relay gate is
     at `server/index.ts:14214`.
   - The connector routes in `server/routes/connectors.ts`: already in
     this file. The file does not change in this range.
6. **Lines that moved** from `551b3a887f` to `3597bf62b6`:
   - `server/index.ts`: the relay route `:14158` is `:14124`. The outbound
     hold `:14270` is `:14236`. The account gate `:14248-14250` is
     `:14214-14216`. `:14250` and `:14254` (the batch 23 section) are
     `:14216` and `:14220`. `personApps()` and the curated names `:11435`
     are `:11415`. `:11884` is `:11864`, and `:12001` is `:11982`.
   - `server/connector-proxy.ts` (`0db1c787b2`, #9035, v0.1.200, which
     frees the body of a refused answer): line 107 is 2 higher, and
     line 108 is gone. A line from 109 to 142 is 1 higher. Lines 143 to
     146 become `:144-151`. A line from 147 is 5 higher. (Correction of
     batch 26: before, this item said that a line from 111 to 149 is 1
     higher and a line from 150 is 5 higher. The hunk headers of `git
     diff -U0 551b3a887f 3597bf62b6` give the lines above.)
   - `server/cloud-connected-apps.ts`: a line from 10 to 79 is 1 higher.
     `server/team-connections.ts`: a line after 226 is 1 lower.
   - `server/request-auth.ts`: the list of GETs that need the desktop
     owner header is `:766-795`, with `GET /api/mcp/servers` at `:778`.
     `/api/connectors/composio-sign-in` is still not on it. So point 27 of
     section 8 stays true.
   - `server/chat-apps-mcp.ts`: a line from 82 is 1 higher.
   - These files do not change in `551b3a887f..3597bf62b6`:
     `server/composio.ts`, `server/composio-users.ts`,
     `server/routes/composio-users.ts`, `server/routes/connectors.ts`,
     `server/host/connect-card-settle.ts`, `server/read-and-draft.ts`,
     `cloudflare/composio-broker/src/common.ts` and `relay/src/limits.ts`.
   - `server/meetings/routes.ts` loses 3 lines (`fc917b752e`). Its call of
     the outbound hold `:101` is `:98`.
7. **Files read completely at `3597bf62b6`.**
   `server/composio-user-choice.ts` (145), `server/cloud-connected-apps.ts`
   (228), `electron/managed-composio.mjs` (131),
   `server/connector-arguments.ts` (217), `shared/app-mentions.ts` (10).
   Read in ranges: `server/composio-session.ts` (379) 1-60, 160-360,
   `cloudflare/composio-broker/src/index.ts` (912) 186-205, 285-430,
   `server/connector-proxy.ts` (443) 30-40, 55-70, 86-153, 170-210,
   350-392, `server/routine-script-globals.ts` 36-78,
   `server/routine-script-runner.ts` 80-108, `server/routine-script.ts`
   104-110. Read completely: `server/connector-response-lifetime.test.ts`
   (56).
   `server/system-prompt.ts` 255-303, `server/team-connections.ts`
   210-228, `server/index.ts` 7029-7051, 7130-7210, 14124-14292.
   For point 11: `server/stdio-lines.ts` (41) and `shared/app-mentions.ts`
   (10) read completely. Read in ranges: `server/index.ts` 7400-7412,
   7681-7686, `server/steer-queue.ts` 120-145,
   `packages/phone-protocol/src/wire.ts` 441-608,
   `server/connector-gate.ts` 195-210, `server/outbound-hold.ts` 1-60,
   `server/config-reload.ts` 1-60, 95-200.
8. **Not verified for this section.**
   - Which actions of `COMPOSIO_MANAGE_CONNECTIONS` Composio offers, and
     whether Composio honours `enable_connection_removal` on a Session
     that exists. No live call was made.
   - That a Session made before v0.1.201 is still in use on a computer
     after the update. It is derived from the reuse checks.
   - Whether the message row stores the @ tags, so that a turn that
     runs again after a restart keeps the note. Only the prompt path was
     read. (Changed: the message has no field for the tags. See point
     11. Whether a queued item keeps its prompt text after a restart is
     still not checked.)
   - Whether the window offers only connected apps in the @ list. The UI
     was not read (backend rule).
   - When a Team Cloud took the new broker address, and so how many
     teams lost member tokens. No deploy log was read.
   - No test of the reference was run.
9. **A routine script never calls a meta tool** (`7d819b013f`, #9331,
   v0.1.201, "Routine scripts: no Composio meta tools, exact toolkits,
   waiting turns"). The reason is in the doc comment: a multi-execute or
   workbench call "runs any app's tools", so it reaches past the one app
   that a call names (`server/routine-script-globals.ts:39-40`).
   - `connectorMetaTool(app, tool)` is true when the app is `composio`,
     or the tool name starts with `COMPOSIO_` or `COMPOSIO.`, or the tool
     name ends with `_MANAGE_CONNECTIONS` or `_WAIT_FOR_CONNECTIONS`
     (`:41-45`). The name is compared in upper case.
   - The refusal text: "A routine script calls one app's own tools only:
     Composio's tools (COMPOSIO_*) and connection cards can reach any
     app, so a script never calls them." (`:47`).
   - Three places check it:
     1. The scan when the script is saved (`server/routine-script.ts:108`).
     2. The globals in the worker, for each app call
        (`server/routine-script-globals.ts:72`). This check comes before
        the check of an approval for each app (`app:*`, `:73`). So an
        approval for each app does not open a meta tool.
     3. The server's thread, for each call that the worker let through
        (`callRefusal`, `server/routine-script-runner.ts:83-93`). It
        checks the slug that the call names and the slug that really
        runs.
   - The server reads the toolkits of the connected apps before the
     check of an app call (`server/routine-script-runner.ts:97-106`).
     They come from `composio.connectedServices`
     (`server/index.ts:8629`). This list tells which app a tool slug
     belongs to. It is not the meta-tool check.
   - So the meta tools stay open to a bot in a turn (section 1, "Meta
     tools"), but not to a routine script. [`automations.md`](automations.md),
     section "Changes up to `3597bf62b6`", has the rest of the routine
     script.
10. **The bridge frees the body of a refused answer** (`0db1c787b2`,
    #9035, v0.1.200, "fix(connectors): release rejected upstream response
    bodies").
    - `readBounded` reads the body in a `try` and releases its reader in
      `finally` (`server/connector-proxy.ts:90-110`, the release at
      `:108`). A reply over 20 MB throws inside the `try` (`:103`). A
      Content-Length over 20 MB throws before the read (`:92`).
    - `relay` puts its work after the fetch in a `try` (`:144`). Its
      `finally` cancels the body and ignores an error of the cancel
      (`:149-151`). So an HTTP error and a reply that is too large both
      free the connection.
    - The order inside the `try` did not change. The bridge reads
      `mcp-session-id` (`:145`) and keeps it (`:146`) before it checks
      the status (`:147`). So a refused answer that carries a session id
      also replaces the id that the bridge sends next.
    - The new test `server/connector-response-lifetime.test.ts` starts
      the bridge as a child process. It has three cases: HTTP 503, a
      Content-Length over 20 MB, and a chunked body over 20 MB
      (`:23-27`). In each case the answer is an `isError` result, the
      body of the fixture closes, and the bridge process stays alive
      (`:52-55`).
    - Before the fix, a refused answer left its body open. The over-size
      path called `reader.cancel()`
      (`96ff84455:server/connector-proxy.ts:97`). The HTTP error path and
      a Content-Length over 20 MB did nothing (`:86`, `:137-140`). How long such a
      body stayed open was not checked.
    - The tool list goes through a front that answers from the last list
      while the real list is read (`createListFront`, `:65-67`). Each
      answer to the client goes through it (`send`, `:68`). This commit
      does not change it.
11. **Notes of the store and team worktrees of batch 26, checked at
    `3597bf62b6`.** The security worktree of batch 26 ran before the
    store and team worktrees. The catch-up after batch 26 checked their
    notes for this file. Each line here is at `3597bf62b6`.
    - **The @ tags are not stored on the message.** The message type
      `WireMessage` has no field for the tags
      (`packages/phone-protocol/src/wire.ts:441-608`). No type of
      `packages/phone-protocol/src` has a field `apps?: string[]`. In
      `startTurn` the tags are used at one place only: the text of the
      user turn (`server/index.ts:7407`, `:7684`). A queued item has no
      field for the tags (`server/steer-queue.ts:136`). Its prompt text
      holds the note (`:144`, `server/index.ts:7042`, `:7135`). A steered
      prompt also holds the note (`server/index.ts:7151`). So a turn that
      starts again from the stored line has no note. A queued item keeps
      the note only while its prompt text is kept (derived, not run).
      This corrects the first item of point 8.
    - **A second reader of the send rule.** The connector gate of a bot
      page reads `bot.outbound` through `sendsWithoutAsking`
      (`server/connector-gate.ts:202`). It refuses a send when the rule
      is "ask" (`:203`). The section "Changes up to `238f2c67e`
      (v0.1.187)", step 6, already says this. So the statement "only
      `server/outbound-hold.ts` reads `bot.outbound`" in section 3.9,
      section 8 (point 8) and section 9 is not correct since v0.1.184.
      The conclusion does not change: the Email app path reads neither
      file, so "Ask every time" still does not hold an Email app send at
      Full access.
    - **The bridge decodes its input with `TextDecoder`** (`b0b1bb2148`,
      #9130, v0.1.200). The bridge reads its stdin through
      `readStdioLines` (`server/connector-proxy.ts:25`, `:443`). That
      function now decodes with `TextDecoder` in place of
      `StringDecoder` (`server/stdio-lines.ts:8`, `:23-25`). The comment
      gives the reason: the `DecodeData` of `node:string_decoder` "aborts
      the process (SIGABRT)" on Node 24.22, and `TextDecoder` replaces the
      bad bytes (`:3-4`). No test of this file was read for the bridge.
      The rule of `d0d95ebe9` does not change: a frame ends only at
      `"\n"` (`:1-2`, `:15`).
    - Notes that this file already had: the shape check of the @ tag
      (point 3), the flag of the broker (point 1), and the /64 rule of
      the broker (the section "Changes up to `551b3a887f`", point 1). The
      cites of `server/index.ts` in this section were checked by the text
      of each line and are correct.

