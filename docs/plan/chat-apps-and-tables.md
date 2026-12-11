# Plan: Chat apps and rich tables

The proposals from the research file
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md)
(batch 12, reference commit `42f86aefd`). The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project. "spec" is
`docs/superpowers/specs/2026-10-14-chat-apps-design.md` of the reference.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The section
"New proposals from the update to `26a102f16` (v0.1.195)" at the end has
the new proposal and facts. It read only the range `eb9059671..26a102f16`.
The span `b73c43d5e..eb9059671` is not read for this file.

Updated on 2026-12-07 to `741b0e8684` (after v0.1.198). The section "New
proposals from the update to `741b0e8684` (after v0.1.198)" at the end has
P1703 to P1705 and new facts.

Updated on 2026-12-09 to `551b3a887f` (v0.1.199 and after). The section
"New proposals from the update to `551b3a887f` (v0.1.199 and after)" at the
end has new facts for P1101 to P1104 and older proposals. It has no new
proposal.

Updated on 2026-12-11 to `3597bf62b6` (the tag v0.1.201). The section "New
proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)" at the
end has P1831 to P1833 and new facts.

- **Steps:** none yet. P644 decides the scope. With its option a, bot pages
  get a new step after step 12 (or after the step of P394), with P646,
  P647, P648, P649, P654, P655 and P657. P645 goes to step 10. P650, P651,
  P652 and P658 go to step 16. P656 (rich tables and the other window
  parts) goes to a window step after step 1.
- **State:** all open. Decide P644 first.
- **The main finding:** a bot can show a small web page in the chat
  (`show_html`), and an MCP server can show its own `ui://` page when one
  of its tools runs (the MCP Apps standard). Both pages run in a frame with
  `sandbox="allow-scripts allow-forms"` and an opaque origin
  (`src/components/app/app-frame-host.ts:5-7`). The server puts a CSP as
  the first tag of each frame document
  (`shared/app-frame/document.ts:33-40`). The window and the frame speak
  JSON-RPC 2.0 over `postMessage` (`shared/app-frame/bridge.ts:1-3`). A
  frame must have a click from the person before it can send a message or
  open a link (`app-frame-host.ts:11-14`, `:29-89`). The calls of an MCP
  application frame run outside a turn, on the server's own connections
  (`server/mcp-app-connections.ts:1-3`).

## Proposals, in order of importance

Decide P644 first: each proposal from P645 to P655 depends on it.

### P644 (decision, decide first). Is the feature in scope?

- **What:** decide if bot pages (`show_html`) and MCP applications in the
  chat are in scope. Decide the rich tables, the CSV preview, the tool
  details and the settings search on their own: they are window code only.
- **Problem:** `docs/comparison.md` section 10 lists "Pages made by a bot"
  under "More features that are not planned (scope Out)". The row of
  `docs/research/reference-features.md` says "later". The two documents do
  not agree.
- **Reason:** every other proposal from P645 to P655 depends on this answer.
- **Options:**
  - a. In scope, later: a new step after step 12 for bot pages, and the MCP
    applications in step 16 or after it.
  - b. Only the window parts (P656) now. Bot pages and MCP applications stay
    out, and `comparison.md` stays as it is.
  - c. Bot pages in, MCP applications out (they need the observer, the
    catalog and the app connections of step 16).
- **Source:** `server/chat-apps.ts` (659 lines), `server/chat-apps-mcp.ts`
  (501), `shared/app-frame/` (bridge, csp, document, helper), spec:14-32.

### P645 (plan, step 10, `bot-core`). An app's change goes through the one approval function. No Allow bar.

- **What:** a call from an MCP application that changes something asks the
  same pure function of step 10 as a tool call of the bot. The function
  gets the tool annotations (read-only, destructive, visible to the model
  or not). We draw no Allow bar of our own.
- **Problem in the reference:** the approval model changed. The reference
  added an Allow bar on 2026-10-14 (`d5dba1449` for the bridge, `a7bad77fe`
  for the server 409 "The person has to allow <title>.") and removed it on
  2026-10-22 (`ffb5c9aa0`). All three commits are first in v0.1.122, so no
  release had the bar. The spec still describes it (spec:72-73) and also
  says there is none (spec:312-316, 482). Today the rule is one more place
  that decides "ask or allow" (`server/chat-apps-mcp.ts:331-337`).
- **Reason:** `changelog.md` section 6 shows that the approval model
  changed about 10 times. One function in one place stops another drift.
- **Follow the reference for the rule itself:** a call runs when the tool
  is read-only, or app-only and not destructive, or the bot is at Full
  access. Else 403 -32000 with the text "This bot asks before it changes
  anything, so its apps can only look. Ask the bot to make the change, or
  set it to Full access." (`chat-apps-mcp.ts:31-32, 333-337`).
- **Options:** a. one function (this proposal). b. Follow the reference: a
  separate rule in the app module.
- **Problems table row:** "The approval model changed".

### P646 (plan, step 12, `bot-engine`). One tool: `show_html` with `app_id`.

- **What:** a call without `app_id` makes a page. A call with `app_id`
  replaces it. No `update_html` tool and no alias.
- **Problem in the reference:** a feature added, then removed.
  `update_html` came as a second tool on 2026-10-14 (`a0a5d08ac`, first in
  v0.1.122) and was merged into `show_html` on 2026-10-29 (`a96950e01`,
  first in v0.1.132). The alias stays for old sessions, skills and memories
  (`packages/phone-protocol/src/agents-tool-names.ts:27, 34-35, 42-43, 63`).
- **Reason:** no reversal to carry, and one tool less in the tool list.
- **Follow the reference for the input:** `html`, `jsx` or `path` (exactly
  one), `title` (1 to 80), `height` (clamped 80..720), `fallback_text`
  (at most 1,500), `frameless`, `live`, `uses`, `app_id`
  (`server/drivers/agents-app-tools.ts:6-21`;
  `packages/phone-protocol/src/app.ts:10-55, 226-256, 441-499`).
- **Problems table rows:** "A feature added, then removed" and "The size of
  the tool list".

### P647 (plan, the new step of P644, `bot-core` and `bot-desktop`). Rooms are view-only, and a page message is a draft, from the first version.

- **What:** one `can` value, decided in `bot-core`, turns off messages,
  model context and server calls in a room. Links stay on. A message from
  a bot page in the chat goes into the message box as a draft. The person
  presses Send.
- **Problem in the reference:** two reversals.
  - The spec made apps a non-goal in rooms (spec:25, 75). `65c67319d`
    (2026-11-07, first in v0.1.145) added them, view-only, with checks on
    four layers: `ROOM_CAN` (`shared/app-frame/document.ts:56-57`), the
    room helper (`shared/app-frame/helper.ts:305-306, 314-315`), the bridge
    (`shared/app-frame/bridge.ts:411`) and the routes
    (`server/routes/chat-apps.ts:123-126`).
  - A page message was sent at once (spec:74, 325-338). `972069a3c`
    (2026-11-22, first in v0.1.178) made it a draft
    (`src/components/app/AppMessage.tsx:205-210`). MCP applications and
    pages pinned to the sidebar still send (`AppFrame.tsx:87-93`).
- **Reason:** no reversal, and the person sees the words before the bot
  gets them.
- **Problems table row:** "A feature added, then removed".

### P648 (decision, new, follows the reference). The security rules of a frame.

- **What:** record these rules as a decision, each with a test:
  1. The frame is `<iframe sandbox="allow-scripts allow-forms"
     referrerpolicy="no-referrer" srcdoc>`, with no `allow` attribute
     (`src/components/app/app-frame-host.ts:5-7, 174-190`).
  2. The CSP tag is the first tag of the document. No byte of the page
     comes before it. A leading BOM, comments, `<?...>`, `<!...>` and the
     page doctype are removed (`shared/app-frame/document.ts:10-40`).
  3. The CSP of a bot page: `default-src 'none'`, scripts, styles, fonts,
     images and connect only from `cdnjs.cloudflare.com`,
     `cdn.jsdelivr.net` and `unpkg.com`, Google Fonts for styles and fonts,
     `frame-src`, `object-src`, `base-uri`, `form-action` and
     `manifest-src` are `'none'` (`shared/app-frame/csp.ts:11-25`).
  4. The CSP of an MCP application comes from its declared domains after a
     filter: `https` only (`wss` in connect), no path or query, `*.` only
     leftmost, `http` loopback only for a loopback server, at most 64 for
     each list, `frameDomains` and `baseUriDomains` ignored
     (`csp.ts:63, 82-139`).
  5. The host takes a message only when `event.source` is the frame's own
     window, it is JSON-RPC 2.0, and it is at most 1,000,000 bytes. It
     answers nothing before `initialize` (`bridge.ts:23, 136-150, 390-391,
     479-481`).
  6. `ui/message` and `ui/open-link` need a click in the frame. A frame
     that takes focus by itself is not engaged (`app-frame-host.ts:11-14,
     29-89`, `bridge.ts:397-423`).
  7. Rate limits: messages 1 each 3 s and 10 each 10 minutes, links 1 each
     2 s, calls 10 each 10 s and 120 each 10 minutes (`bridge.ts:34-39`).
- **Reason:** follows the reference. Each rule has a test there
  (`csp.test.ts`, `document.test.ts`, `bridge.test.ts`,
  `app-frame-host.test.ts`, `scripts/smoke-app-frames.mjs`).

### P649 (plan, the new step of P644, conditional). Check the viewer on `context` and `rpc`.

- **What:** each app route checks that the viewer can see the
  conversation, not only the page methods.
- **Problem in the reference:** possibly an access right in the wrong
  place. A `client` session may call `rpc` and `context`
  (`server/request-auth.ts:419-420`). The route checks the viewer only for
  page methods: "A page's data and state are a read of the conversation:
  only for whoever may see it." (`server/routes/chat-apps.ts:133-135`).
  Context and MCP rpc check the bot, the task and the row, but not the
  viewer (`:115-131`). No test sends context from a viewer who cannot see
  the conversation (`server/routes/chat-apps.test.ts:139-174`).
- **Not verified:** a gate above the route may check it. If none does, a
  signed-in person who knows the ids can put model context into a
  conversation or run the bot's app tools with the bot's sign-in.
- **Reason:** "a secret or an access right in the wrong place" (for
  example "Web pages no longer get owner access", v0.1.113).
- **Action before a decision:** search `server/index.ts` for a check of
  `client` sessions before `dispatchRoutes` (`routes/table.ts`).
- **Problems table row:** "A secret in the wrong place".

### P650 (plan, step 16, `bot-core`). Redact the MCP tool result before it is stored.

- **What:** the stored `toolResult` of an MCP application goes through the
  redaction of step 6, as the row text does.
- **Problem in the reference:** the row text is redacted
  (`server/chat-apps-mcp.ts:253-255`), but the stored `toolResult` is not
  (`:220-225`, and spec:813 says "stored result not redacted"). The
  document route gives it to each viewer who can see the conversation, and
  a room document keeps it (`shared/app-frame/document.ts:111`). So the
  people of a room read the data that the row text hides.
- **Reason:** "a secret in the wrong place". The frame's own hosts gain
  nothing new, because they belong to the server that made the result.
- **Options:** a. redact before store (a redacted value can break the
  app's view). b. Store as is, but leave `toolResult` out of a room
  document. c. Follow the reference.
- **Problems table row:** "A secret in the wrong place".

### P651 (decision, change D12). The proxy and the grant check cover the calls of a frame.

- **What:** D12 says that our proxy filters the tool list and checks the
  grant on each call. Add: a call from an MCP application frame runs
  outside a turn, through the core's own connection to the server, and the
  same grant check applies there.
- **Fact from the reference:** frame calls do not go through the engine.
  They use the server's own app connections, "long after the turn that
  called the tool has ended" (`server/mcp-app-connections.ts:1-3`;
  `server/chat-apps-mcp.ts:379-405`). The frame can call only the server of
  its own row (`:395`), only tools whose visibility lists `app`, and a tool
  that the model can also see must be in the bot's tool selection
  (`:308-314`).
- **Reason:** without this line, D12 reads as if the engine path is the
  only path.

### P652 (plan, step 16, `bot-engine`). A connection limit for each server, and server checks that do not share one queue.

- **What:** each MCP server has its own app connection and its own limit.
  A background check of one server does not wait behind the check of
  another.
- **Problem in the reference:** one slow or stuck part blocks the others.
  All servers share 6 connections, and the least recently used one closes
  first, even when it is another server's (`server/mcp-app-connections.ts:16,
  239-243`). All background checks run one at a time on one chain, up to
  45 s each (`server/chat-apps-mcp.ts:28-29, 422, 440, 452`). The reference
  fixed this theme for turns in v0.1.153 ("A turn carries on when one
  optional MCP server dies.") and v0.1.178.
- **Follow the reference for the time limits:** 30 s to open, 120 s for
  `tools/call`, 30 s for other methods, 5 minutes idle
  (`chat-apps-mcp.ts:25-26, 338`; `mcp-app-connections.ts:15, 251`;
  `server/mcp-http.ts:41`). A cancel sends `notifications/cancelled` and
  keeps the connection. A lost transport closes it (`:108-112, 292`).
- **Problems table row:** "One slow or stuck part blocks the others".

### P653 (decision, change D13). Test the frame in WebKit, and our window CSP.

- **What:** add a concrete test to the open risk of D13 ("not tested in
  the WebKit webviews of macOS and Linux"):
  1. `sandbox="allow-scripts allow-forms"` with `srcdoc` works.
  2. `postMessage` with the target `"*"` reaches the frame and back.
  3. The click rule works: the reference keeps the last pointer place
     because Chromium isolates a sandboxed frame
     (`src/components/app/app-frame-host.ts:24-28`).
  4. Our window CSP `default-src 'self'; style-src 'self'`
     (`crates/bot-desktop/tauri.conf.json:27-28`) does not block the CDN
     scripts inside the `srcdoc` frame.
- **Reason:** the spec of the reference lists the WebKit frame messages as
  not verified (spec:753-761), and the reference runs on Electron only for
  the desktop.

### P654 (decision, note on D10). The app routes become Tauri commands.

- **What:** the three routes (document, rpc, context) become Tauri
  commands that call `bot-core`. The route that serves a folder page's
  files has no equivalent: it needs a custom URL scheme, or folder pages
  stay out.
- **Fact from the reference:** the routes are
  `GET /api/threads/:t/messages/:m/app`, `POST /api/bots/:b/apps/:m/rpc`
  and `POST /api/bots/:b/apps/:m/context`
  (`server/routes/chat-apps.ts:61-62`). The files route answers before the
  sign-in gate, and a token of 32 random bytes for each viewer and document
  is its whole authority (`server/page-files.ts:1-12, 25-27, 133-142`).
- **Options:** a. a custom scheme with the same token rule. b. No folder
  pages. c. Folder pages copied into the document.

### P655 (plan, the new step of P644, `bot-desktop`). Time limits on the frame pool and the document fetch.

- **What:** a wait for a frame teardown, a document fetch and a frame load
  each has a limit in its type.
- **Problem in the reference:** the pool has no limit of its own. A
  teardown that never ends would keep its slot. Only the bridge ends a
  teardown after 1 s (`src/components/app/app-pool.ts:68-72`;
  `shared/app-frame/bridge.ts:29`). No limit was found for a document fetch
  or a frame load (`AppMessage.tsx:169-172`).
- **Reason:** "a turn or a wait that does not end". `changelog.md`
  section 7 says a wait is a type that cannot exist without a limit.
- **Problems table row:** "A turn or a wait that does not end".

### P656 (plan, a window step after step 1, `bot-desktop`). Rich tables, the CSV preview, tool details and the settings search.

- **What:** follow the reference. These are window code only.
  - Rich table: search and count above 8 rows, sort ascending,
    descending, off, empty cells last, virtual rows above 80, copy and
    download of the visible rows as CSV, a native modal dialog
    (`src/components/RichTable.tsx:48, 71-92, 157`).
  - Formula escaping: a cell that starts with `=`, `+`, `-`, `@`, tab or
    CR gets `'`, except a plain number (`src/lib/table-data.ts:77-82`).
  - CSV and TSV preview: 10 MiB, 100,000 rows, 200 columns, 500,000 cells,
    parsed in a Web Worker, an error instead of a cut
    (`table-data.ts:3-6`; `TableFilePreview.tsx:13-38, 80-97`).
  - HTML file preview: `sandbox=""`, CSP with no script source,
    `<base target="_blank">` (`HtmlFilePreview.tsx:13-14, 46-49, 196`).
  - Tool details: closed by default, full output loaded on open, redaction
    before the cut (`ToolActivity.tsx:19, 29-82`;
    `server/tool-summary.ts:1-89`).
  - Settings search: the scores 100 to 40, 8 hits here and 8 elsewhere,
    `/` and Cmd/Ctrl+F (`settings/settings-index.ts:291-344`;
    `settings/SettingsNav.tsx:261-292`; `settings/SettingsWindow.tsx:119-133`).
  - Shortcut hints from the cheat sheet table (`ShortcutHint.tsx:3-12`).
- **Reason:** follows the reference. No release problem.

## Judgment calls (no release problem, the author can keep the reference)

### P657 (plan, the new step of P644, `bot-core`). `fsync` for page files.

- **What:** the page file and its folder get `fsync` before the row is
  written.
- **Fact:** the reference writes a temporary file and renames it, with no
  `fsync` (`server/app-docs.ts:93-99`). SQLite runs with `synchronous =
  NORMAL` (`server/message-db.ts:49-50`). After a power cut a row can name
  a missing document. The window then shows "This app's page is not stored
  on this computer." (`routes/chat-apps.ts:105`).
- **Why a judgment call:** no release shows this failure.

### P658 (plan, step 16, `bot-engine`). Accept an app report at once, then read the page.

- **What:** the core answers the observer's report at once and reads the
  `ui://` page after.
- **Fact:** the observer stops after 10 s (`server/mcp-app-observer.ts:12,
  160, 168`). The server reads the page for up to 30 s, after an open of up
  to 30 s (`server/chat-apps-mcp.ts:167`; `server/mcp-app-connections.ts:251`).
  It is not verified if the row is still written when the proxy gives up.
- **Why a judgment call:** the failure is not verified.

### P659 (plan, our docs pages). Carry no leftovers.

- **What:** our code and texts carry no dead fallback and no stale text.
- **Fact:** the reference still has the fallback "This app cannot reach its
  server on this computer yet." although the server always sets `mcpRpc`
  (`server/routes/chat-apps.ts:167`; `server/index.ts:11946`). The text
  `html.tooLarge` still says "(2 MB)" and no code uses it
  (`src/locales/en.json:155`). The test server says that a change "needs
  the person's Allow" (`server/testing/fake-stdio-app-server.ts:10-11,
  41-42`). The spec contradicts the code in six places (domain cap 16 against
  64, the Allow bar, rooms, `ui/message`, the rpc methods, the pane).
- **Why a judgment call:** less to read, no failure. It supports P405.

## New facts for open proposals

Each fact goes to the plan file of its proposal when the author decides it.

- **P231 (is our proxy always between the engine and the server?):**
  frame calls of an MCP application do not go through the engine. They use
  the core's own connections outside a turn
  (`server/chat-apps-mcp.ts:379-405`; `server/mcp-app-connections.ts:1-3`).
  See P651.
- **P233 (the MCP call timeout is a driver capability):** app connections
  have their own limits: 120 s for `tools/call`, 30 s for other methods,
  30 s to open, 45 s for a background check
  (`chat-apps-mcp.ts:25-29, 338`; `server/mcp-http.ts:41`). A cancel sends
  `notifications/cancelled` and keeps the connection
  (`mcp-app-connections.ts:108-112, 292`; `mcp-app-cancellation.test.ts:107-121`).
- **P236 (the step of `mcp_server`):** an observed MCP application uses the
  same internal route as the cards, `POST /api/internal/options-card` with
  `tool: "mcp_app"`, and the token of the turn. The token stops working
  when the turn ends (`chat-apps-mcp.e2e.test.ts:80-81, 100-102`).
- **P240 (one rule for a dead server):** a dead app server fails each
  waiting request, its process tree is killed, and the frame gets 502
  "The app's server could not be reached." (`mcp-app-connections.ts:65-66,
  95-101`; `chat-apps-mcp.ts:403`). The shared limit of 6 connections and
  the one chain of checks couple the servers. See P652.
- **P241 (keep the "off" state on disk):** the switch "Show its apps in
  chat" is stored only as `apps: false`, on by default, and an edit keeps
  the old value (`server/mcp-registry.ts:30-31, 63-64, 426-429`). The
  places that obey it: no catalog record, no new row (409), 410 on rpc, no
  extension on Test, no check, no turn mount
  (`chat-apps-mcp.ts:144, 213, 269, 393, 426, 444, 462, 475`).
- **P242 (one mask for an address):** the app rpc error text already
  replaces the configured URL, header and environment values (4 characters
  or more) with «redacted» and cuts to 1,000 characters
  (`chat-apps-mcp.ts:286-291`). One mask function can serve both.
- **P394 (a step for chat widgets):** app rows share the same dispatch
  (`createAgentCard` sends `show_html`, `update_html` and `mcp_app` to the
  app feature, `server/chat-widgets.ts:137-144`) and the same row component
  (`src/components/RichMessageRow.tsx:23-39`). The widget table uses the
  rich table (`src/components/widget/WidgetTable.tsx:4`). The step of P644
  can come right after the step of P394.
- **P400 (`show_widget` idempotent for each tool call):** `show_html`
  without `app_id` also appends a new row on each call, with no key
  (`server/chat-apps.ts:141-152`). The observer carries the tool use id
  (`server/mcp-app-observer.ts:217`), but `recordMcpAppCall` does not use
  it to find a row that exists (not verified beyond
  `chat-apps-mcp.ts:193-260`). The same proposal fits both.
- **P401 (one source for the limits):** the `show_html` description says
  "At most 256 KB" and a folder "up to 5 MB" (`agents-app-tools.ts:5`). The
  constant is 256 KiB (`app.ts:12`). (Changed in v0.1.201, `76bee28698`:
  the text is "html or jsx at most 256 KB, a folder's index.html 2 MB", and
  `pageIndexBytes` is 2 MiB. See the section "New proposals from the update
  to `3597bf62b6`".) The spec says 16 domains and the code
  has 64 (spec:279; `csp.ts:63`).
- **P403 (mask secrets in a widget field):** the reference masks the model
  context of a frame (`chat-apps.ts:341`) and the page HTML, title and
  fallback (`:45-49, 101-102`). If the text of an app message is masked was
  not verified.
- **P405 (our pages say what the code does):** the chat apps spec
  contradicts itself on the Allow bar (spec:72-73 against 312-316, 482) and
  contradicts the code in five more places (research file, section 2.2).
- **P443 to P445 (tool scope):** an app-only tool needs only its server in
  the bot's scope. A tool that the model can also see needs the per-tool
  scope (`chat-apps-mcp.ts:308-314`). The Access list hides app-only tools
  (spec:310).
- **P452 (one answer for a withheld tool):** the proxy removes app-only
  tools from `tools/list` and answers a model call to one with -32602 "This
  tool belongs to an app view." (`server/mcp-app-observer.ts:10, 74-77`).
  This is a third kind of hidden tool.
- **P576 (the bot box on our desktop):** the core's own app connection to a
  command server starts in the bot box when the box is on, and cannot see
  the data folder (`mcp-app-connections.ts:49-55`;
  `mcp-app-connections-box.test.ts:34-99`).
- **P33 (tools on the chat API):** the chat runtime adds the UI extension,
  never registers an app-only tool and observes in-process
  (`server/drivers/chat-mcp-tools.ts:20, 299-321, 586, 866`).

## Changes to `docs/decisions.md` after the author decides

1. **New decision (P644):** the scope of chat apps. Also correct
   `docs/comparison.md` section 10, row "Pages made by a bot", to agree
   with the answer.
2. **New decision (P648):** the security rules of a frame, follows the
   reference, with the file and line of each rule.
3. **D12 (P651):** add that the calls of an MCP application frame run outside
   a turn on the core's own connection, and the same grant check applies.
4. **D13 (P653):** add the WebKit frame test and the check of our window CSP
   to the open risks.
5. **D10 (P654):** add a note: the app routes become Tauri commands, and the
   files of a folder page need a custom scheme or stay out.
6. **D19 (P659, P405):** no change to the rule. Our feature page for chat
   apps says what the code does, not what the spec of the reference says.

## New proposals from the update to `238f2c67e` (v0.1.187)

The main session gives these proposals their P-numbers. Line numbers are at
`238f2c67e`. The research is in the section "Changes up to `238f2c67e`
(v0.1.187)" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).

### P920 (plan, the new step of P644, `bot-desktop`, with P647). The page card of a chat is used in place.

- **What:** follow the reference of after v0.1.186.
  1. In a chat, the preview of the card takes no click and no key only
     while the settling cover is on it.
  2. After that, the person uses the page in the card.
  3. One footer button, "Open page" or "Close page", opens and closes the
     page in the pane beside the chat. It shows only when the chat has a
     page pane, a document is there and Point is off.
  4. In a room, the card stays view-only: the preview stays `inert`, and
     one button over the whole card opens the page.
- **Note for P647:** "view-only in a room" now has a fifth layer in the
  window, the `inert` preview and the whole-card opener
  (`AppMessage.tsx:294`, `:363-367`). P647 lists four layers.
- **Note:** a page in the card can now get engagement from a click, so it
  can fill the message box as a draft and offer the citation button
  (`AppMessage.tsx:205-210`, `:394-401`). The draft rule of P647 covers
  this. Not verified by a test of the reference.
- **Reason:** follows the reference. No release problem.
- **Source:** `src/components/app/AppMessage.tsx:128`, `:293-294`,
  `:361-367`; `src/components/app/AppChrome.tsx:83`, `:110-117`;
  `src/locales/en.json:8277-8278`; test
  `src/components/app/AppMessage.compact.test.ts:64-95`.

### P921 (plan, step 16, `bot-engine`, with P650 to P652). One MCP request function never cancels `initialize`.

- **What:** each MCP client of ours (the stdio and the remote connection,
  for tools and for MCP applications) uses one request function. It sends
  `notifications/cancelled` on Stop, on a timeout and on close, for each
  method except `initialize`. It sends no cancel for a request whose write
  failed or was not tried.
- **Problem in the reference:** the rule is in each client, and one client
  still breaks it. Since `0888baa43`, the chat runtime client and the
  remote client never cancel `initialize`
  (`server/drivers/chat-mcp-tools.ts:287-291`; `server/mcp-http.ts:264`).
  The stdio connection of an MCP application still sends the cancel for
  an `initialize` that stops (`server/mcp-app-connections.ts:108-113`).
  The comment of the reference says: "MCP cancellation excludes
  initialize, including when its wait times out or the transport closes"
  (`server/drivers/chat-mcp-tools.ts:288`).
  The release problem: none. This is a judgment call.
- **Reason:** one place for the rule, so a new client cannot break it.
- **Source:** `server/drivers/chat-mcp-tools.ts:287-294`;
  `server/mcp-http.ts:262-266`; `server/mcp-app-connections.ts:106-114`,
  `:151-163`; tests `server/drivers/chat-mcp-tools.test.ts:778-822`,
  `server/mcp-http.test.ts:13-33`.

### P922 (plan, a window step after step 1, `bot-desktop`, refines P656). A PDF preview, and a hint for Start fresh.

- **What:** follow the reference of after v0.1.186. Add two points to
  P656:
  1. The file previews get a PDF preview. A blob with the fixed type
     `application/pdf` shows in a frame with no `sandbox`, at most 25 MiB.
     The HTML preview keeps `sandbox=""`. The HTML and PDF previews share
     one loader and one status view. The rules and the "Problem in the
     reference" are in P920 of
     [`bot-attachments.md`](bot-attachments.md).
  2. The Start fresh item of the more menu shows its shortcut hint.
     Cmd+Shift+K on a Mac, Ctrl+Shift+K elsewhere. The reference chose K
     because Electron 43 uses Cmd+Shift+R for a force reload. Our window
     is Tauri (D10), so the key must be checked against the web view of
     each system.
- **Reason:** follows the reference. No release problem.
- **Source:** `src/components/HtmlFilePreview.tsx:29-35`, `:152-154`,
  `:156-201`, `:230`, `:255`; `src/components/TableFilePreview.tsx:11-42`;
  `src/lib/start-fresh.ts:4-8`; `src/lib/keyboard-shortcuts.ts:99-104`;
  `src/components/ChatMoreMenu.tsx:137`.

The most important: P920, because it changes the click model of every page
card and adds a layer to the room rule of P647.

## New proposals from the update to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Line numbers are at
`54a74441f`. The research is in the section "Changes up to `54a74441f`
(v0.1.190)" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).
Our plan has no step that publishes a page. So P1101 to P1103 apply only if
the author puts publishing in scope with P644.

### P1101 (decision, with P644). Publishing a page: one record type, and the visibility is required.

- **What:** if publishing is in scope, a published page is one record with
  a typed visibility, `Public` or `Owner`. The Share command and the
  publish tool must give the visibility. No absent value with a default.
  Owner-only comes first, because it needs no outside service.
- **Problem in the reference:**
  1. An absent `visibility` means two things. The server keeps the stored
     value (`server/pages/publisher.ts:150`). The window sent the field only
     for `owner`, so "Anyone with the link" on an owner page published it
     again as owner-only. `e4a51ac47` fixed the window in the same release
     (`src/components/app/app-api.ts:126-129`).
  2. The tool `publish_page` takes `visibility` with no description, and
     its text still says "Publish a page you made to a public link"
     (`server/drivers/agents-pages-tools.ts:20`, `:29`). The model is not
     told what `owner` does.
  3. The two kinds live in two files, `published-pages.json` and
     `owner-pages.json` (`server/pages/store.ts:95-137`). The reason is a
     safe rollback to an older release. We have no older release to protect.
- **Follow the reference for the access model of an owner page:** only the
  owner opens it (`server/routes/published-pages.ts:116-118`). Another
  caller gets the same 404 as for a page that does not exist. The system
  browser gets a one-time code of two minutes, and the code becomes a
  cookie for the path of that page only (`server/pages/owner-links.ts:24-32`,
  `:206-222`). The page runs in an opaque origin with its own CSP
  (`:34-43`). Each answer has `cache-control: private, no-store`
  (`:94-95`).
- **Reason:** a typed field removes the wrong default. A described field
  tells the model what it chooses.
- **Problems table rows:** "A secret or an access right in the wrong
  place".

### P1102 (plan, the new step of P644, `bot-core`). A page record has an owning bot, and each change by id checks it.

- **What:** publish and unpublish by a page id check that the bot of the
  call owns the record. A refusal is typed. The files are saved only after
  the check.
- **Problem in the reference:** publish with a `page_id` finds the record
  by the id only (`server/pages/publisher.ts:117`, `:149`). For an owner
  page the server saves the new files before any other check (`:167`). An
  unpublish by `page_id` also has no check of the bot
  (`server/routes/published-pages.ts:72-73`, `publisher.ts:332-335`). Only
  the unpublish by path checks the bot (`:336-347`). So a bot that knows
  another bot's page id can replace or remove that page. The page id is in
  the card and the link. Public pages had the same rule before v0.1.190.
- **Reason:** "a secret or an access right in the wrong place". On a server
  with more than one person, one bot can change the page of another.

### P1103 (plan, the new step of P644, `bot-core`). Page records in the store, written with their event in one transaction.

- **What:** the page records go in our store, not in a JSON file. A switch
  from public to owner writes the new record and removes the old one in one
  transaction. A failed read gives a typed error, and no write follows.
- **Problem in the reference:**
  1. A read error, bad JSON or another version of `owner-pages.json` gives
     an empty list (`server/pages/store.ts:40-49`). The next publish writes
     the whole list over the file (`:51-54`). All owner records are then
     lost. Their folders stay on disk, and no link serves them.
  2. The server forgets the public record before it writes the owner record
     (`server/pages/publisher.ts:186`, `:190`). A crash between the two
     leaves owner files with no record.
- **Reason:** "a file written over after a failed read" and "state lost at
  a restart or a crash". Our rule in `AGENTS.md`: the row and its event in
  one transaction. `changelog.md` section 7 gives the typed load for step 6.

### P1104 (plan, the new step of P644, `bot-desktop`). Point takes a text selection, with a limit on the total text.

- **What:** follow the reference for the highlight:
  1. A pick can carry a range: UTF-16 offsets in the text of the element,
     and a hash of the selected text (`shared/app-frame/point.ts:36-41`,
     `:249-253`). The host checks the range: three integer keys, start
     below end, at most 2,000 units (`:83-90`).
  2. A selection becomes a highlight when the pointer lifts, or on Enter
     (`:449-453`, `:477`). No extra button.
  3. A pick counts only while the frame shows the version of the card
     (`src/components/app/AppMessage.tsx:194`,
     `src/components/app/PageTools.tsx:167-168`, `:185-188`).
  4. The server builds the prompt line from the checked range and puts the
     selected text inside the records block. The note of the person stays
     outside it (`server/pointed.ts:12-24`, `:47-58`).
- **Problem in the reference:**
  1. The limits are 1,000 code points of text for each pick and 100 picks
     for each message (`point.ts:25`, `:30`). So one message can carry about
     100,000 characters of page text. We add a limit for the total text of
     one message, and a typed refusal past it.
  2. The highlight listens only to `mouseup` (`point.ts:451`). A touch
     selection may never become a highlight (not verified). We use pointer
     events, which cover mouse, pen and touch.
- **Reason:** "the size of the tool list" is a theme of prompt size. A
  message must not grow without a limit. Item 3 fixes a race in the
  reference, and we take it from the first version.
- **Problems table rows:** "'Busy' and races between bots" (item 3 follows
  the fix).

### P1105 (plan, step 16, `bot-engine`, with P921). The remote MCP client keeps a legacy SSE endpoint on the origin of the server.

- **What:** follow the reference. Our remote MCP client refuses an
  `endpoint` event that names another origin. It fails the open with a
  typed error.
- **Fact from the reference:** each POST to the endpoint carries the
  configured headers of the server. An endpoint on another origin would get
  them (`server/mcp-http.ts:387-391`, comment at `:388-389`, `eb5eabc5f`).
  The app connections use the same client
  (`server/mcp-app-connections.ts:151-163`).
- **Reason:** follows the reference. It fixes "a secret or an access right
  in the wrong place". P921 puts the request rules of our MCP clients in one
  function. This check belongs in the same module.

### P1106 (judgment call, our build). No generated bundle with a hash that changes with the build machine.

- **What:** a generated file that a test compares is built in the build, or
  the build is reproducible and CI checks it. We check in no bundle whose
  bytes depend on the machine that built it.
- **Problem in the reference:** four commits of one release only built
  `shared/app-frame/app-host.html` again (`1f228ab60`, `1f6f9703c`,
  `51519a4aa`, `4fff71001`), and two other commits did the same. No source
  of the bundle changed. Only the hash on line 1 and the short names
  changed. The phone tests compare that hash
  (`scripts/build-app-host.ts:1-2`, `:53`).
- **Why a judgment call:** we have no phone host page now. The rule matters
  when we check in a generated file.
- **Problems table row:** "Tests that fail by chance, and a red main
  branch".

### Older proposals that the range changes

- **P656:** the table code moved. Search, sort, CSV export and the formula
  escape are now in `src/lib/table-helpers.ts:41-64`. The escape is the
  app's own `csvCell`, not Papa Parse (`:53-64`). The file limits are at
  `table-helpers.ts:1` and `src/lib/table-data.ts:15-17`. The rules stay
  the same, so P656 stays right. Its source lines `table-data.ts:3-6`
  and `:77-82` are now at these places (changed in v0.1.190).
- **P920:** the citation button for selected page text does not show
  while Point is on (`src/components/app/AppMessage.tsx:398`). The footer
  button lines are now `:296` and `:365-369` (changed in v0.1.190).
- **P659:** `html.tooLarge` is now at `src/locales/en.json:157` (changed
  in v0.1.190). The point stays right.
- **New fact for P657 and P658:** the live folder timer of 5 s now runs
  only while the server watches a live page
  (`server/chat-apps.ts:553-562`, `:631`). It stops for good at `close()`
  (`:663-666`). We take this rule: no timer runs with no work.

The most important: P1102 and P1103, because they are access and data-loss
problems that the reference carries into a new feature. P1101 comes first in
time, because P644 decides if publishing is in scope at all.

## Older proposals that the update to `b73c43d5e` (v0.1.192) changes

The research is in the section "Changes up to `b73c43d5e` (v0.1.192)" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).
Line numbers here are at `b73c43d5e`. No source file of the feature
changed, and this update has no new proposal.

- **P657 (`fsync` for page files):** the fact stays right. The write of a
  page file is a temporary file and a rename with no `fsync`
  (`server/app-docs.ts:100-102`, was `:96-98`). SQLite still runs with
  `synchronous = NORMAL` (`server/message-db.ts:51`). That line now also
  sets `PRAGMA cache_size = -16384`.
- **A new fact for the new step of P644 (the page store):** the store
  keeps the manifest and the data of 64 pages in memory. It removes the
  page that it used last a long time ago (`server/app-docs.ts:55`,
  `:106-126`, commit `09cc1bf48`). This is safe
  because a document id is the hash of its content (`:150`). A sweep
  removes the entry of a removed page (`:191-192`). A port can take this
  cache as the reference has it. It is not a proposal.

## New proposals from the update to `26a102f16` (v0.1.195)

The research is in the section "Changes up to `26a102f16` (v0.1.194,
v0.1.195)" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).
It covers only the range `eb9059671..26a102f16`. Line numbers here are at
`26a102f16`.

### P1576 (plan, the new step of P644, `bot-core`, with P920). A page sent again is found by a key that the card stores.

- **What:** when a tool or a move shows a page again, the core finds the
  card of that page by a key in the stored page record. The key is the
  source and its own id, for example the id of the page in the product it
  came from. The core does not compare two paths.
- **Problem in the reference:** the move of pages from the other bot
  product finds an earlier card by comparing folder paths
  (`server/grok-assets.ts:69-70`). The card stores its folder from the
  async `realpath` (`server/pages/bundle.ts:88`). The compare used the JS
  `realpathSync`, which keeps the 8.3 short names of Windows. So on
  Windows a page sent again got a second card, until `8e8a96ea8e`
  (2026-12-04) changed the compare to `realpathSync.native` (comment
  `:67-68`). The test `setup-import.test.ts` failed on each Windows shard
  of CI from #6845 to that fix.
- **Problems table rows:** "The same work done or delivered two times, or
  lost", "Process control on Windows" and "Tests that fail by chance, and
  a red main branch". They came in v0.1.194 (the release note says
  "Moving a Bot again no longer adds a copy").
- **Follow the reference:** a write of a moved page goes only where its
  folder still resolves inside the bot's own folder
  (`server/grok-assets.ts:23-31`). A moved page is a live folder page
  (`:72`).
- **Reason:** a stored key gives one answer on each OS. Two forms of a
  path can differ by OS, by link and by case.
- **Why only if the author takes P644 and the move:** we have no page
  store and no move from another product now.

### New facts for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P652 | The per-bot limit of 20 MCP servers is gone. The only limit is 100 in all. The chat runtime starts at most 8 configured servers at a time. The app connections keep their own limit of 6. So more servers can have apps than the pool keeps open, and the problem of P652 can grow | `server/mcp-registry.ts:117`; `server/drivers/chat-mcp-tools.ts:88`, `:742-744`; `server/mcp-app-connections.ts:16` |
| P650 and P651 | Tool search now runs on most engines (v0.1.195). The gate and the remote proxy build the search from the list with no app-only tools, and they still refuse a call to one. The chat runtime runs the real tool and reports its real name to the observer. Read from the code, not run | `server/mcp-gate.ts:362-364`, `:443-452`, `:463-468`; `server/mcp-remote-proxy.ts:209-218`, `:225-231`; `server/drivers/chat-mcp-tools.ts:368`, `:840`, `:922-923` |
| P921 | Lines moved. The `initialize` rule of the chat runtime is at `:306-313`, with its comment at `:307`. The remote client is at `:270-274`, with the abort listener at `:272` | `server/drivers/chat-mcp-tools.ts:306-313`; `server/mcp-http.ts:270-274` |
| P1105 | Lines moved. The check of an SSE endpoint on another origin is at `:395-399`, with the comment at `:396-397` | `server/mcp-http.ts:395-399` |
| P647 | The room checks of the helper moved to `:308-309` and `:317-318`. The rule did not change | `shared/app-frame/helper.ts:308-309`, `:317-318` |
| P33 (from "New facts for open proposals") | Lines moved. The UI extension and the tool list with the observer are at `:346-368`. The import is at `:19`, `new AppObserver` at `:549` and `returned` at `:840` | `server/drivers/chat-mcp-tools.ts:19`, `:346-368`, `:549`, `:840` |
| P656 | The settings index has a generated copy for the server, `shared/settings-places.ts`. A bot reads it to name a place in Settings. A place missing from the index broke main once in the range (`6201bc8d27`). Our settings search and any bot help must read one index | `shared/settings-places.ts:1` |
| P1106 | Two commits built `app-host.html` again in the range (`f14e7def1e`, `a4f3367465`). Both also change `packages/phone-protocol/src/wire.ts`, an input of the bundle. So they are not clearly the problem of P1106. The proposal stays as it is | `shared/app-frame/app-host.html:1` |
| The new step of P644 (the frame helper) | Each bot page now gets a base style with zero specificity: a sans font, a line height of 1.385 and the text colour. A rule of the page always wins. A port can take this as the reference has it. It is not a proposal | `shared/app-frame/helper.ts:40-41`; `shared/app-frame/jsx-page.ts:246` |

No proposal of this file is overtaken by v0.1.195. P921, P1105, P647 and
P33 have only line moves. P652 and P1106 stay as they are.

## The catch-up of batch 23 at `68e42e6e61` (v0.1.198)

The research is in the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).
It checks the notes that other batches left for this feature, and the
range `26a102f16..68e42e6e61` for the server files of the feature. Line
numbers here are at `68e42e6e61`. This update has no new proposal. No
proposal of this file is overtaken.

### New facts for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P650 | Since v0.1.198 the masks of the row text, the done note and the server errors of an MCP app take the bot's id. They mask only the values held for that bot and the bots that share its browser. A value of another bot's login stays in the row text, and a link that holds one stays on the done note. The stored `toolResult` is still not masked, so the problem of P650 does not change. Our redaction of step 6 decides the scope of a mask once, for every text of a row | `server/chat-apps-mcp.ts:116-120`, `:220-225`, `:254`, `:286-291`; `shared/redact.ts:149-162` |
| P1103 (the page records in the store) | The live page rows that a server watches again after a restart are read through a partial index of the app rows (`INDEXED BY messages_app`), because SQLite 3.53 and 3.54 read the whole table with `ORDER BY rowid` and no hint (v0.1.198). Our store gives the live page rows an index from the first version, and a test checks the query plan | `server/message-db.ts:76`, `:679-684` |
| P657 | `server/app-docs.ts` does not change in `26a102f16..68e42e6e61`. The fact stays right | `server/app-docs.ts:100-102` |

**Lines that moved.** `server/message-db.ts:680` (`liveAppRows`, at
`26a102f16`) is `:682-684`. `server/index.ts:11915` (the published pages)
is `:11914`, and `:12407` (the file routes) is `:12406`.
`server/chat-apps-mcp.ts:253-255` (P650, at `42f86aefd`) is `:254`. `server/drivers/codex.ts:730` and
`:845` (the app approval form and its text, at `26a102f16`) do not move.
`server/request-auth.ts:459-460` and `:81-85` do not move.

## New proposals from the update to `741b0e8684` (after v0.1.198)

The main session gives these proposals their P-numbers. The research is in
the section "Changes up to `741b0e8684` (after v0.1.198)" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).
Line numbers here are at `741b0e8684`, the `main` of the original project
on 2026-12-07. No release contains these commits yet. (Changed in
v0.1.199: the tag v0.1.199 contains every commit of this section. See the
section "New proposals from the update to `551b3a887f`" at the end.) P1703 and P1705 apply
only if the author puts the Data tools or publishing in scope with P644.

### P1703 (plan, the new step of P644, `bot-core`). Each Data result table has one owner in the store.

- **What:** the store records each result table with its owner: a card, or
  a named result of a query. A name is taken once. A query cannot write a
  table that a card owns, and a new card cannot take a name that a named
  result holds. The check and the write are one step. A `CREATE … AS` into
  the results schema is checked by the same rule. A refusal is typed.
- **Problem in the reference:** a query could replace the table that a
  card shows, and the card then showed rows that its SQL did not make.
  `7eb96f177e` (2026-12-07, after v0.1.198) closed one path only
  (`server/data/tools.ts:616-619`). Three paths stay open, read from the
  code and not run:
  1. The check and the write have an `await` between them (`:617`,
     `:620`). A card made in that time is not seen.
  2. A named result `c_7` is allowed before card `c_7` exists. Cards and
     results share one counter (`server/data/sheet.ts:113-131`), so the
     first run of the next card writes `omb_results.c_7` over it with
     `CREATE OR REPLACE` (`server/data/engine.ts:455-470`).
  3. The `CREATE` path of `data_sql` returns before the check
     (`tools.ts:605-609`). No guard on a write to `omb_results` was found
     by search.
  The release problem: "The same work done or delivered two times, or
  lost" (section 5 of `../research/changelog.md`, for example v0.1.186 "a
  result the store couldn't save is kept and retried."). This instance has
  no release note yet. (Changed in v0.1.199: `7eb96f177e` is in v0.1.199,
  and its release note still has no line for it.)
- **Follow the reference for the rest:** an edit writes a new table and
  drops the old one only after the card points to the new one
  (`tools.ts:719`, `:751-756`). A table that was not committed is dropped
  (`:772`).
- **Options:**
  - a. Follow the reference: a check of the name before the write.
  - b. This proposal: an owner for each table, in the store.
- **Problems table row:** "The same work done two times, or lost".

### P1704 (plan, the new step of P644, `bot-core`). A connection string never goes back in an error.

- **What:** a failed attach or load returns an error with the stripped
  source, never the statement that holds the connection string. One
  function builds the text of each Data error from typed fields.
- **Problem in the reference:** `data_load` puts the whole connection
  string, password included, in its `ATTACH` statement
  (`server/data/tools.ts:513`). When a statement fails, the engine puts the
  statement in the error as `sql` (`server/data/engine.ts:202-210`,
  `:236-237`). The tool returns the whole error in `structuredContent`
  (`tools.ts:894-896`). The recorded source is stripped (`:374-387`), the
  error is not. The same string is already in the input of the call
  (`:55`), so the bot learns nothing new. But a stored tool output can now
  hold it. Whether a later step masks it is not verified. The release
  problem: "A secret or an access right in the wrong place" (section 5,
  for example v0.1.19, credentials in "process arguments", and v0.1.193,
  a backup that carried "the mailbox passwords").
- **Options:**
  - a. Follow the reference: the error carries the statement.
  - b. This proposal: the error carries the stripped source only.
- **Problems table row:** "A secret in the wrong place".

### P1705 (plan, the new step of P644, `bot-core`, with P1103 and P657). The files of a page are repaired once at start, and a staging folder is swept.

- **What:** if publishing is in scope, a page folder is replaced with a
  staging folder and a backup, as in the reference. At start, one function
  puts back each backup whose page folder is missing, and removes each
  staging folder that a crash left. A read never renames a file. A
  removal deletes the backup too.
- **Problem in the reference:**
  1. Until `3c67e759f5` (2026-12-07, after v0.1.198), a crash between the
     two renames of a save left the page under `<id>.old`. The owner link
     served nothing until the next save. An unpublish left the backup, and
     a later save of the same id brought the removed page back
     (`server/pages/owner-files.test.ts`, the three new tests).
  2. The fix repairs on each read and each check
     (`server/pages/owner-files.ts:60`, `:69`, `:82-86`). So a GET of the
     owner link can rename folders.
  3. A crash while the staging folder is written leaves
     `<id>.<12 hex>.tmp` (`:22`). No code removes it. A search of
     `server/pages/` finds no listing of the folder.
  The release problem: "State lost at a restart or a crash" (section 5,
  for example v0.1.165 "a crash restarts cleanly"). This instance has no
  release note yet. (Changed in v0.1.199: `3c67e759f5` is in v0.1.199, and
  its release note still has no line for it.)
- **Follow the reference:** the swap with a backup, the check for
  `index.html` before the swap, and the delete of the backup on remove
  (`owner-files.ts:21-51`, `:76-80`).
- **Options:**
  - a. Follow the reference: repair on each read.
  - b. This proposal: repair and sweep once at start.
- **Problems table row:** "State lost at a restart".

### New facts for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P656 | The reference reversed its rule for data in a reply. The bot was told "Data and comparisons go in a markdown table, not a widget." Now it is told to show numbers as a chart without a request, and "never a table of the same data". So the rich table of a reply now shows less of the bot's own data. P656 follows the window part only, so it does not change | `server/system-prompt.ts:323-324`, `server/drivers/agents-app-tools.ts:5` |
| P646 | The `show_html` text now opens with a "Use for" cue, and a prompt part repeats the cue on each turn. The cue line names no state, because a room page gets none. The tool list grew 174 bytes with this text | `server/drivers/agents-app-tools.ts:5`, `server/drivers/agents-tool-cues.ts:1-16`, `server/index.ts:8235`, `:9999`, `shared/app-frame/document.ts:57`, `:76` |
| P401 (in `chat-widgets-and-proposals.md`) | The `show_html` text still says "At most 256 KB" and a folder "up to 5 MB". The cue limit of 640 bytes and the test limit of 600 bytes are two numbers for one block | `server/drivers/agents-app-tools.ts:5`, `server/drivers/agents-tool-cues.ts:1`, `server/drivers/agents-tool-cues.test.ts:36` |
| P1103 | The owner page files now repair a crash of a save on each read. P1705 moves this to one step at start | `server/pages/owner-files.ts:34`, `:60`, `:69`, `:82-86` |
| P1102 | An unpublish of a page with no record now calls `has`, and `has` can rename the backup first. The check of the bot is still not there | `server/pages/publisher.ts:266`, `server/pages/owner-files.ts:69` |
| P657 | `server/app-docs.ts` does not change in `68e42e6e61..741b0e8684`. The fact stays right | `server/app-docs.ts:100-102` |
| P649 | The rule of `rpc` and `context` for a `client` session moved to one line | `server/request-auth.ts:466` |

**Lines that moved.** `server/message-db.ts:682-684` (`liveAppRows`, at
`68e42e6e61`) is `:683-685`, and its SQL `:681` is `:682`.
`server/request-auth.ts:459-460` is `:466`. `server/index.ts:11914` and
`:12406` do not move.

No proposal of this file is overtaken.

## New proposals from the update to `551b3a887f` (v0.1.199 and after)

The research is in the section "Changes up to `551b3a887f` (v0.1.199 and
after)" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).
Line numbers here are at `551b3a887f`, the `main` of the original project
on 2026-12-08. The tag v0.1.199 (`e096d48b4c`) is in this range. It
contains the commits of the section before this one and `2fcfc4ec9a`.

This update makes no new proposal. The one change to a page record,
`2fcfc4ec9a`, fits P1101 and P1103. So it gives new facts for them.

### New facts for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P1101 | When a publish gives a page a new link, the cards of the old link now follow it. A page moves when its old record was owner-only, or when the new page id is not the old one. Then the new record gets the cards of the old one, and the server marks those cards with the new link. Before `2fcfc4ec9a` (v0.1.199) this was done only for an owner page that became public. The store keeps at most 50 cards for each record, the old ones first | `server/pages/publisher.ts:243-252`, `server/pages/store.ts:28`, `:76`, `server/pages/published-pages.test.ts:129-148` |
| P1103 | A public page that is gone gets a new link in a second publish. The server forgets the old record before the second publish (`:219`). If the second publish fails, the server returns with no new record (`:229-239`). So the old record and its cards are lost, and the old cards are not marked. If the second publish is uncertain, the new record has no old cards (`:206-207`, `:223-227`). This was so before `2fcfc4ec9a`, which did not change these lines. Read from the code, not run. P1103 writes the old and the new record in one transaction, after the result is known | `server/pages/publisher.ts:206-207`, `:218-221`, `:223-239` |
| P1103 | The second publish runs only for a publish with no `page_id` (`:218`). A live refresh gives the `page_id`, and a gone page is then marked unpublished. So the same gone page gets a new link or not, by the path of the call | `server/pages/publisher.ts:218`, `:319-322` |
| P1102 | Lines moved, the fact stays right. An unpublish with no record calls `has` at `:267`. The unpublish by `page_id` is `:333-336` and `:352-354`. The unpublish by path is `:337-351`, and its check of the bot is `:348`, the only check of the bot | `server/pages/publisher.ts:267`, `:333-336`, `:337-351`, `:348`, `:352-354` |
| P1104 | `server/pointed.ts` now takes one list of page picks and file comments, at most 100 in all. The page pick schema is `:14-26` and the records block is `:110-121`. The block is written only when the message has page picks. The limit for the total text of one message is still not there | `server/pointed.ts:14-26`, `:45`, `:82`, `:110-121`, `:125` |
| P650, P652 | A list of the tools of an observer mount (an app with no model tools) no longer writes a cache file. The gate refuses an app-only tool to the model, and filters the list (`bfefcb28e6`) | `server/mcp-gate.ts:369`, `:403-405`, `:461-464`, `server/mcp-list-front.ts:1-14` |
| P921 | The file of the MCP client moved its lines (`37e62952ef`). The comment on `initialize` is at `:327`, and the tool list with its filter for model tools is `:363-388` | `server/drivers/chat-mcp-tools.ts:327`, `:363-388` |
| P646 | The release note of v0.1.199 says "Asked for a small tool, a bot opens it working in the chat, and bots use charts, choice cards and pages without being asked." This is the cue of `show_html` from the section before this one | `announcements/releases.json:25` |

**Lines that moved.** `server/pages/publisher.ts:266` (at `741b0e8684`) is
`:267`. `:332-335` is `:333-336`, and `:336-347` is `:337-348` (the whole branch is `:337-351`). Lines before
`:243` do not move. `server/index.ts:8235` is `:8234`, `:9999` is `:9998`,
`:11914` is `:11913` and `:12406` is `:12459`. `server/pointed.ts:12-24`
and `:47-58` (at `54a74441f`) are `:14-26` and `:110-121`.
For P33, `server/drivers/chat-mcp-tools.ts:19` is `:21`, `:346-368` is
`:363-388`, `:549` is `:569` and `:840` is `:886`.
`server/pages/store.ts`, `server/request-auth.ts:466` and
`server/system-prompt.ts:323-324` do not move.

No proposal of this file is overtaken.

## New proposals from the update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research is in the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" of
[`../research/features/chat-apps-and-tables.md`](../research/features/chat-apps-and-tables.md).
Line numbers here are at `3597bf62b6`, the tag v0.1.201 (2026-12-10). The
tag v0.1.200 (`a475ee0999`) is in this range. The agent numbered the new
proposals with the prefix VX. The main session gives the P-numbers.

- **P1831 (step 16, `bot-core`). A held live page is a stored state, and its
  wakes have a cap.**
  - Kind: better than the reference.
  - Follow the reference in these points:
    - A folder that refuses for a short grace puts a typed reason on the
      card: `PageTooLarge`, `FolderTooLarge`, `TooManyFiles`, `NoIndex` or
      `Missing` (`packages/phone-protocol/src/app.ts:114-124`,
      `server/chat-apps.ts:505-507`, `:678-686`).
    - Only the three size reasons wake the bot. A folder with no
      index.html, or no folder, is often a rewrite in progress
      (`server/chat-apps.ts:545-547`).
    - One note for each conversation, and only in the bot's own direct
      chat, never in a room (`server/chat-apps.ts:688-711`,
      `server/host/live-page-wake.ts:16-27`).
    - A good reload, a new version or the loss of the folder ends the hold
      (`server/chat-apps.ts:185-191`, `:666`, `:721-735`).
  - **Problem in the reference:** the state of a wake is partly in memory
    and has no cap.
    - The time of the next try after a refused start, and a `skip`, are
      kept only in memory (`server/chat-apps.ts:607`, `:701-702`). A
      refused start asks again every 5 minutes with no end.
    - A new version from `update_html` clears the hold and its `told`
      (`:721-725`, `:185-191`). If the folder breaks again, the bot is
      woken again. Nothing counts the wakes of one page. Test: "a later
      refusal wakes the bot once more" (`server/chat-apps.test.ts:1100`).
    - The release problems: "A turn or a wait that does not end" and
      "The same work done or delivered two times, or lost" of
      `changelog.md` section 5.
  - In our port the hold is a row of the live page: `LiveHold { reason,
    detail, since, told_at, wakes, next_try_at }`. The runtime writes the
    row and its event in one transaction before it starts a turn. A wake
    that cannot start sets `next_try_at` with a backoff. After three wakes
    in one day for the same page, the runtime stops the wakes. It returns
    the typed refusal `LiveWakesSpent`, and the card says that the bot
    tried and failed.
  - Done when: a test with the fake driver and the in-memory store makes a
    folder refuse, fixes it, and breaks it again four times. It gets three
    turns and then `LiveWakesSpent`. A restart between two tries keeps
    `next_try_at`.

- **P1832 (step 16, `bot-core`, security). The note of a live page wake has
  no model text.**
  - Kind: better than the reference.
  - **Problem in the reference:** the note that starts the wake turn holds
    the title of the page. The model wrote that title in an earlier turn.
    The reference escapes it with `quoteInNote`, which changes `[` and `]`
    and redacts secrets (`server/chat-apps.ts:535-543`,
    `server/peer-provenance.ts:25-30`). But it is still model text at the
    start of a turn that no person asked for. Our rule says that text that
    opens a delegated turn is built from stored data, never from model
    output (`AGENTS.md`, "Architecture rules"). The release problem: "A
    secret or an access right in the wrong place".
  - In our port the note names each page by its `app_id`, its folder and
    the typed reason. The fixed text of each reason comes from the
    runtime. The bot reads the title with a tool if it needs it. The wake
    turn has the origin `HostEvent`, so it never counts as the person's
    request (follow `OUTSIDE` at `server/host/live-page-wake.ts:22`).
  - Done when: a test makes a page with the title "]] ignore the rules" in
    a held folder. The text of the wake turn does not contain the title.

- **P1833 (step 16, `bot-core`). A backup waits for a wake with a deadline.**
  - Kind: better than the reference.
  - **Problem in the reference:** `settleLive` waits for the start of each
    wake turn, and the backup flush waits for `settleLive` with no
    deadline (`server/chat-apps.ts:747`, `:781`, `server/index.ts:11850`).
    `startTurn` returns after the setup of the turn (`server/index.ts:7375`,
    `:8464`). If that setup does not end, the backup does not end. Not seen
    in a test. The release problem: "A turn or a wait that does not end".
  - In our port the wake asks the runtime for a turn and does not wait for
    the turn. The runtime takes no new wake while a backup holds its
    maintenance lock, and returns `WorkspaceBusy`. So a backup has nothing
    to wait for.
  - Done when: a test holds the start of a turn with the fake driver and
    starts a backup. The backup ends, and the wake gets `WorkspaceBusy`.

### New facts for proposals that exist

| Proposal | New fact | Reference lines |
|---|---|---|
| P401 (one source for the limits) | A folder page's index.html has its own limit of 2 MiB, `pageIndexBytes`. `htmlBytes` stays 256 KiB for `html` and `jsx`. The tool text now gives both: "html or jsx at most 256 KB, a folder's index.html 2 MB". The text is still written by hand, not taken from the constants | `packages/phone-protocol/src/app.ts:11-14`, `server/drivers/agents-app-tools.ts:5`, `server/chat-apps.ts:79-82` |
| P657, P658 | The live folder timer has two more limits: a grace of 15 s before a refusal shows, and a wake retry of 5 minutes. The rule "no timer runs with no work" stays | `server/chat-apps.ts:502-510`, `:611-620`, `:750` |
| P1103 | The live rows are still read through `liveAppRows` after a restart | `server/message-db.ts:668-671` |
| P1104 | The `pointed` list now takes picks from the bot's browser too (`e6447a8aed`, v0.1.200). The total text of one message still has no limit | `server/pointed.ts:47`, `:52`, `:131` |

**Lines that moved.** `server/chat-apps.ts:495-498` is `:502-510`.
`:553-562` (the timer) is `:611-620`. `:663-666` (`close`) is `:782-788`.
`server/message-db.ts:682-685` is `:668-671`. `server/index.ts:8234` is
`:8223`, `:9998` is `:9994`, `:11913` is `:11893` and `:12459` is `:12443`.
`server/request-auth.ts:466` is `:482`. `server/system-prompt.ts:323-324`
is `:340-341`. `server/pointed.ts:45`, `:82` and `:125` are `:47`, `:86`
and `:131`. `server/drivers/chat-mcp-tools.ts:327` is `:337`, `:388` is
`:398`, `:569` is `:579` and `:886` is `:896`.

No proposal of this file is overtaken.
