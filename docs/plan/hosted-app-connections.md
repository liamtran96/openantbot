# Plan: Hosted app connections

The proposals from the research file
[`../research/features/hosted-app-connections.md`](../research/features/hosted-app-connections.md)
(batch 7, reference commit `96ff84455`). Updated to `238f2c67e` (v0.1.187)
and on 2026-12-01 to `54a74441f` (the tag v0.1.190). Updated on 2026-12-05
to commit `26a102f16`, the tag v0.1.195. Only what the range from
`eb9059671` changes was updated. The sections at the end name the changes. The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 6, 10 and 16, a note to D12, and the gap of OAuth sign-in
  (P369, with P244).
- **State:** all open.
- **The main finding:** the posting service (a key) and the hosted app (an
  OAuth sign-in, no key) each become one ordinary custom MCP server. A post
  or a payment through such a server never meets the per-bot sending rule:
  Full access approves before the outbound check, and the "Send on your
  behalf?" hold has only two callers (`server/auto-approve.ts:112-114`,
  `server/index.ts:14257`, `server/meetings/routes.ts:101`). The name rule
  misses plural tool names such as `payouts_create`
  (`packages/phone-protocol/src/outbound.ts:14-40`).

## Proposals

- **P365 (decision, steps 10 and 16). Decide money and posts by more than
  the tool name.** A server, or a row of the hosted app table, can be marked
  as one that moves money. Then each tool of that server with no
  `readOnlyHint` is outbound. This belongs to the "one pure approval
  function" row of `changelog.md` section 7. See also P342.
  - Why: the name rule has singular words only. `payouts_create`,
    `transfers_create`, `payments_create` and `payments_void` are not
    outbound, so "Always allow" can be saved for them, against v0.1.176.
    The names come from a synthetic catalog.
  - Source: `packages/phone-protocol/src/outbound.ts:14-40`, `:94-105`;
    `server/provider-tool-allow.ts:39`; `server/turn-outcome.ts:107`;
    `server/testing/whop-like-catalog.ts:1-2`, `:104-108`, `:128`.
- **P366 (decision, step 10). One approval function for each MCP tool
  call.** The sending rule and Full access follow the same rule on the
  Composio path and on the custom MCP path. The same row of `changelog.md`
  section 7. Same rule as P341.
  - Why: Full access approves before the outbound check. The "Send on your
    behalf?" hold has two callers only, Composio and meetings.
  - Source: `server/auto-approve.ts:112-114`; `server/index.ts:14257`;
    `server/meetings/routes.ts:101`.
- **P367 (decision, step 16, extends P232). The token store never writes
  after a failed read.** This holds for all five methods that change it, and
  for the spent-refresh marks too.
  - Why: each read error reads as empty, and each changing method writes
    that empty object plus its change. A failed read during a refresh
    deletes each other sign-in.
  - Source: `server/mcp-oauth-store.ts:63-104`, `:107-114`;
    `server/mcp-oauth.ts:475`, `:482`.
- **P368 (plan, step 16, with P234). The key path of the posting service
  fits the first version of step 16 (headers only).** The key is stored
  apart from the entry and added as a header only when a turn starts, only
  for the saved address. The address rules apply.
  - Why: it needs only a header, so it fits the first version of step 16.
    The reference adds the key only for the server `postiz` at its saved
    address, and only when a turn starts.
  - Source: `server/postiz/connection.ts:17-37`, `:75-80`;
    `server/config.ts:1222-1224`; `server/postiz/service.ts:149-181`.
- **P369 (gap, with P244). The hosted app cards come after P244.** They
  need the OAuth sign-in. The flow: save off, sign in, test the tools, then
  turn on. Recognition is by the exact address. The sign-in contact cards
  wait in the same way (P345).
  - Why: they need the OAuth sign-in of P244.
  - Source: `src/lib/hosted-mcp-apps.ts:8-38`, `:117-150`;
    `src/components/McpServersPanel.tsx:341-414`.
- **P370 (plan, step 16). Disconnect is one core command.** It turns the
  server off, forgets the token, revokes it and removes the key, in one
  transaction. See also P347.
  - Why: the hosted app can stay signed in and off. The route of the
    posting service does not remove the key, so the window saves an empty
    key first.
  - Source: `src/components/McpServersPanel.tsx:472-475`;
    `server/postiz/service.ts:183-196`; `src/components/PostizCard.tsx:226`.
- **P371 (plan, step 16). A write of the server entry never stops in
  silence.** It gives a typed refusal.
  - Why: after a busy wait of 10 s, `write()` stops with no error, so a key
    save can succeed and the entry is never written.
  - Source: `server/postiz/service.ts:34-35`, `:70-75`.
- **P372 (plan, step 16). Keep the "key refused" mark across a restart,
  and tell the person that a restart ended a sign-in.** See also P346.
  - Why: "state lost at a restart". The mark is in memory. The window turns
    a 404 and a lost connection into the same text.
  - Source: `server/key-rejections.ts:6`; `server/mcp-oauth.ts:228-232`;
    `src/lib/mcp-sign-in.ts:84-86`.
- **P373 (decision, step 16 or later). A new connection does not reach all
  bots at once.** Same choice as P344.
  - Why: each bot with "every enabled MCP server" gets the payment tools at
    once, and the hosted app asks for admin access across businesses.
  - Source: `src/locales/en.json:30`, `:27`.
- **P374 (plan, step 6). Test the one redaction function with the JSON key
  shape and the token-store shape.**
  - Why: a `JSON.parse` error can quote part of a key in a log line. The
    diagnostics mask misses `"key"`, `"access"` and `"refresh"`.
  - Source: `electron/workspace-credentials.mjs:61`, `:70`;
    `electron/diagnostics.mjs:66-67`.
- **P375 (plan, step 16, extends P239). A key check goes only to an address
  that passed the address check.** An SSE endpoint must have the same origin
  as its server.
  - Why: the key check sends a key to a private address. The SSE transport
    sends the `Authorization` header to the address that the server names.
  - Source: `server/postiz/service.ts:120-125`;
    `server/mcp-http.ts:383-387`, `:421-425`.
  - Update (`54a74441f`): the SSE half is now in the reference, so it
    follows the reference and is no longer better than it. Since v0.1.190
    the client refuses an `endpoint` event on another origin
    (`server/mcp-http.ts:387-394`, commit `eb5eabc5f`). Release note:
    "**MCP:** legacy SSE servers can't redirect requests to another
    address". The key-check half stays better than the reference:
    `server/postiz/service.ts` did not change.
- **P376 (decision, adds to D12). The cards of named services are data rows
  of one table.** We reach the posting service only through its public
  endpoints, because it is AGPL-3.0. If we include the logo of the hosted
  app (Apache-2.0), it needs a line in `NOTICE`. See also P345.
  - Why: our license rules in `AGENTS.md`.
  - Source: `docs/verification/postiz.md:7`;
    `src/assets/whop/README.md:1-6`; `src/lib/hosted-mcp-apps.ts:27-28`.
- **P377 (plan, step 16, tests). No test address switch in shipped code.**
  A test injects the address through the constructor.
  - Why: the environment variable `OMB_POSTIZ_CLOUD_URL` accepts each https
    host.
  - Source: `server/postiz/connection.ts:39-50`.

Already a proposal, not numbered again: never show the last four characters
of a key is P20 (`server/index.ts:11570`).

## Proposals from the update to v0.1.187

The update read the reference from `96ff84455` to `238f2c67e` (the version
commit of v0.1.187, which has no tag and no release). No file of the two
connections changed. The changes are in the paths that they use. The main
session gives the P-numbers.

- **P891 (decision, step 10 and the new step of P644 for bot pages, extends
  P366). A tool call from outside a turn meets the same approval function
  as a turn.** A post or a payment through a person's MCP server, from a bot
  page, follows the sending rule and the money rule of P365, as the same
  call in a turn and as a Composio send from the page do.
  - **Problem in the reference:** the connector gate passes `false` for
    "this sends" on the path of a person's MCP server
    (`server/connector-gate.ts:312`). So a page that declared
    `"mcp:postiz:schedulePostTool"` posts at Full access after a click,
    also when the bot's sending rule is "ask". A Composio send from the same
    page reads `isOutboundTool` and the sending rule, and is refused
    (`:202-204`, `:259`). The release problem: "The approval model changed"
    (v0.1.111, v0.1.144, v0.1.176).
  - Why: better than the reference. One function for every path: the turn,
    the app view and the bot page.
  - Depends on P644 (`chat-apps-and-tables.md`): with its option b (bot
    pages and MCP applications stay out), P891 waits. P645 already sends a
    change of an MCP application through the one approval function.
  - Source: `server/connector-gate.ts:197-206`, `:257-262`, `:293-322`;
    `server/chat-apps-mcp.ts:348-377`; commit `3529752e9` (v0.1.184).
- **P892 (plan, steps 9 and 10). The approval function gets the server and
  the tool as two fields, never from a flat name.** The ACP driver knows
  which server it mounted under which name. It gives the core the server and
  the tool as two typed fields. A tool name that the driver cannot map to a
  mounted server is a typed "unknown tool", and the core asks.
  - **Problem in the reference:** some ACP engines give an MCP tool as
    `mcp_<server>_<tool>` or as `other` with a text summary. The name rule
    guesses the server from the first word after `mcp_`
    (`packages/phone-protocol/src/outbound.ts:73`) and reads `other` from
    the summary text (`:102-113`). A server name with an underscore is cut
    in the wrong place. A reader ran the function on 2026-11-30:
    `mcp__web_search__post_message` is outbound, but
    `mcp_web_search_post_message` is not. These parses came as fixes in
    v0.1.186 (commits `45605c8f9`, `65780d818`). The release problem: "The
    approval model changed" (v0.1.176, v0.1.186).
  - Why: better than the reference. A typed field cannot be split in the
    wrong place.
  - Source: `packages/phone-protocol/src/outbound.ts:64-88`, `:102-128`;
    `server/auto-approve.ts:106-107`, `:116`.

## New facts from the update to v0.1.187

- **P365.** The name lists did not change. `payouts_create` is still not
  outbound (`packages/phone-protocol/src/outbound.ts:14-40`). A bot page
  adds one more path where the server's `readOnlyHint` decides
  (`server/connector-gate.ts:311`). P890 of `connected-apps.md` is the same
  choice for Composio tools.
- **P368.** The key of the posting service and the MCP header values lose
  the white space around them on a save. A save refuses a header value that
  a header cannot carry (`server/config.ts:40`, `:305`;
  `server/mcp-registry.ts:204-206`, `:395-396`). Follow the reference: a
  bad character in a saved key fails one request, not the server
  (v0.1.184).
- **P887 of `connected-apps.md`.** The posting service and the hosted app
  are person's servers, so the mount order of P887 puts them before the
  Composio bridge (`server/drivers/turn-mcp.ts:43-58`).

## New facts from the update to v0.1.190

The update read the reference from `fa1a92378` to `54a74441f` (the tag
v0.1.190). No file of the two connections changed. The changes are a new
row of the hosted app table and a fix of the SSE transport. Each Source is
at `54a74441f`.

- **P366 and P891.** In v0.1.190 the hosted app table has a row "Composio
  Connect" (`src/lib/hosted-mcp-apps.ts:107-116`). One sign-in gives each
  app of the person's Composio account to the bots as one custom MCP
  server. A call through it takes the path of a custom MCP server, so at
  Full access a send of mail gets no "Send on your behalf?" hold and no
  per-bot sending rule. The hold has the same callers as before
  (`server/index.ts:14225`, `:14261`; `server/meetings/routes.ts:101`,
  `:104`). The notice says that the per-app controls of Connected apps "do
  not apply here" (`src/locales/en.json:55`). So P366 now covers a second
  path to the same apps as Composio. Derived from the code, not run.
- **P369.** The table has nine rows. Composio Connect has no key field, so
  it needs the OAuth sign-in of P244 too. Its name `composio-connect` is not
  reserved (`shared/mcp-name.ts:2-15`).
- **P373.** Composio Connect reaches each bot with "every enabled MCP
  server" at once, as the hosted app does. Its notice asks the person to
  "choose which bots can reach it under Bot access" (`en.json:55`).
- **P375.** The SSE half follows the reference now (see the update line of
  P375).
- **P376.** Still correct. The new row uses the glyph `Blocks`, not a logo,
  because "Composio publishes no logo licence we have checked"
  (`src/lib/hosted-mcp-apps.ts:111-112`).

## Proposals from the update to v0.1.190

The main session gives these proposals their P-numbers.

- **P1053 (decision, adds to D12, with P366 and P891). A card for the
  person's own Composio account.** D12 lets a person save a Composio
  project key, and our proxy filters and checks each call. v0.1.190 of the
  reference adds a second way: an OAuth sign-in to the person's Composio
  account, as a hosted app card. The author chooses one:
  - **Problem in the reference:** the reference has two paths to the same
    apps with two sets of rules. The Composio bridge has the outbound hold
    and the per-app controls (`server/index.ts:14225`, `:14261`). The
    Composio Connect card has neither (`src/locales/en.json:55`,
    `src/lib/hosted-mcp-apps.ts:107-116`). A bot at Full access, the
    default level, with the card can send mail with no "Send on your
    behalf?" card (derived, not run). The release problem: "A secret or an
    access right in the wrong place" (v0.1.190 adds this path) and "The
    approval model changed" (v0.1.111, v0.1.176). Section 6 of
    `changelog.md` has other pairs of paths that the reference added and
    then changed.
  - Option a: no such card. D12 stays the one path to Composio.
  - Option b: the card, but through the same proxy, the same approval
    function and the same sending rule as the path of D12 (P366, P891).
  - Option c: the sign-in replaces the key of D12 (no key to paste). It
    needs the OAuth sign-in of P244, and the rules of option b.
  - Why: options a, b and c are each better than the reference: one set of
    rules for each send to an app, whatever the path.
  - Note: `docs/decisions.md` is not changed by this update. If the author
    chooses option b or c, D12 needs a new line.
  - Source: `src/lib/hosted-mcp-apps.ts:107-116`;
    `src/lib/hosted-mcp-apps.test.ts:62-68`; `src/locales/en.json:54-55`;
    `server/index.ts:14225`, `:14261`; `server/meetings/routes.ts:101`,
    `:104`; `server/auto-approve.ts:117`, `:119`; commit `b8ccb0d30`.

## New proposals from the update to `eb9059671` (v0.1.193)

The research file has the section "Changes up to `eb9059671` (v0.1.193)".
That update read only the range from `b73c43d5e` to `eb9059671`. The
range from `54a74441f` to `b73c43d5e` was not read for this feature. This
update adds no proposal. Each line number below is at `eb9059671`.

**New facts for proposals that exist.**

- **P892.** v0.1.193 adds one more parse of a flat tool name
  (`fae1b3d89`). For a generic ACP ask `other` with the summary "Run
  mcp_<server>_<tool>", `providerRequestTool` tries the names of the
  turn's servers and of the built-in bridges. When exactly one fits, it
  gives `{server, tool}`, and a grant key follows
  (`server/provider-tool-allow.ts:38-68`; `server/index.ts:6442-6447`).
  The send check of the same ask still takes the first word after `mcp_`
  as the server (`packages/phone-protocol/src/outbound.ts:70-78`). So one
  ask gets two parses (derived, not run):
  - The flat name `mcp_web_search_post_message` is not outbound: its
    action starts with the read verb `SEARCH` (`outbound.ts:47`, `:93-96`,
    `:124`). The key resolves to the server `web_search` and the tool
    `post_message`.
  - The typed name `mcp__web_search__post_message` is outbound (`POST` is
    a send verb, `outbound.ts:20`), so it gets no key
    (`server/provider-tool-allow.ts:64`).
  - So the card of the generic ask offers "Always allow" for a tool that
    the typed name holds as a send. After the grant, the next generic ask
    of that tool is approved with no card (`server/auto-approve.ts:119`,
    `:121`).
  - The release problem: "The approval model changed" (v0.1.176,
    v0.1.186), repeated in v0.1.193. P892 already fixes it: the driver
    gives the server and the tool as two typed fields, and the send check
    and the grant key read the same fields.
- **P1053.** v0.1.193 adds a third path to the person's own Composio
  apps. With a project key, the server can adopt a Composio user that the
  person made in Composio's own tools (`server/composio-users.ts:98-107`,
  `:136-154`). The refusal of a personal key sends the person to Composio
  Connect (`server/composio-users.ts:25-26`). The bridge path keeps the
  outbound hold for this user too, because it is the same bridge. The
  decision of P1053 now covers three paths. `docs/plan/connected-apps.md`
  P1295 has the choice of the user.

**Lines that moved.** At `eb9059671`:

- `server/provider-tool-allow.ts:39` (the outbound check of a key, at
  `96ff84455`) is `:64`. The key work is in `providerResolvedToolAllowKey`
  (`:57-68`).
- `server/auto-approve.ts:112-114` (at `96ff84455`, the main finding and P366)
  is `:117-119`.
- `server/auto-approve.ts:106-107` and `:116` (P892, at `238f2c67e`) are
  `:109-110` and `:119`.
- `server/auto-approve.ts:117` and `:119` (P1053, at `54a74441f`) do not
  move.

The other citations of this file were not mapped.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the section "Changes up to `26a102f16` (v0.1.195)".
That update read only the range from `eb9059671` to `26a102f16`. The new
proposal is P1501. The main session gives the P-number. Each line number
below is at `26a102f16`. The Team Cloud is out of scope (D10), so P1501 is
for the day a shared server comes.

- **P1501 (plan, a later step for a shared server, with P1496 of
  `connected-apps.md`). The add of a server sets whose it is.** Follow the
  reference for the result: a key that the team saves (the posting
  service) is the team's, and a server that needs each person's sign-in is
  each person's own. Better: the add request carries the scope as a field,
  and the core writes the server and its scope in one transaction. No
  probe and no order of events decides it.
  - **Problem in the reference:** the posting service writes the server
    first and its scope after it (`server/postiz/service.ts:81-82`). A
    hosted app becomes `person` only when a probe calls `requireSignIn`
    before any sign-in entry exists (`server/mcp-oauth.ts:322-332`;
    `server/host/team-connections-host.ts:118-121`). The card starts the
    sign-in at once after the add, so the order is not fixed (derived,
    not run). When the sign-in comes first, the server stays the team's,
    and one person's sign-in reaches each bot. The release problem: "A
    secret or an access right in the wrong place" (v0.1.193, among
    others).
  - Why: better than the reference. `AGENTS.md` asks for the row and its
    event in one transaction before anything acts on it.
  - Source: `server/postiz/service.ts:76-86`;
    `server/host/team-connections-host.ts:111-121`, `:517-525`;
    `server/team-connections.ts:85-119`.

**New facts for proposals that exist.**

- **P1053.** A removed MCP server is forgotten on a Team Cloud, so a new
  add of the same name is new (`server/host/team-connections-host.ts:522-525`).
  The three paths to the person's Composio apps do not change in this
  range.

**Lines that moved.** At `26a102f16`:

- `server/postiz/service.ts:149-181` and `:167-181` (at `96ff84455`) are
  `:150-182` and `:168-182`.
- `server/index.ts:6442-6447` (P892, at `eb9059671`) is `:6435-6440`.
- `server/auto-approve.ts`, `server/provider-tool-allow.ts` and
  `packages/phone-protocol/src/outbound.ts` do not change in this range.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The research file has the section "Changes up to `68e42e6e61`
(v0.1.198)". That update read only the owned commits of worktree
`update-link-apps-198` in `2bd09a761d..68e42e6e61`. Each line number
below is at `68e42e6e61`. No commit of the range changes the posting
service or the hosted app, so this update has no new proposal for this
file. The proposals about the personal Composio key are
P1637, P1638, P1639, P1646 and P1647 in
[`connected-apps.md`](connected-apps.md).

### Notes from v0.1.198 for proposals that exist

- **P1053.** v0.1.198 adds a fourth path to the person's own Composio
  apps: a personal key (`uak_`), pasted or from Sign in with Composio.
  The refusal that sent a personal key to Composio Connect is gone
  (`server/composio-users.ts:328-336`; `server/routes/config.ts:461-464`).
  The new path goes through the Composio bridge and the relay
  (`server/composio.ts:285-290`), so it has the checks of the relay. The
  Composio Connect card still has the problem that P1053 names. The
  decision of P1053 now covers four paths. P1646 of
  `connected-apps.md` has the choice of the personal key.

**Lines that moved.** At `68e42e6e61`:

- `server/routes/config.ts:453-454` (at `26a102f16`, the refusal of a
  personal key) is gone. The key save is `:452-479`.

## The catch-up of batch 23 at `68e42e6e61` (v0.1.198)

Batch 23 checked the notes that batches 20 and 22 left for this feature.
The research file has the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23". No note changes a proposal of this file, and this update has no
new proposal. Each line here is at `68e42e6e61`.

**Lines that moved.**

- `server/index.ts:14257` (the main finding and P365, at `96ff84455`) is
  `:14218`. `server/meetings/routes.ts:101` does not move.
- The rule of the app view (`server/chat-apps-mcp.ts:324-330` at
  `96ff84455`) is `:322-336`.
- `server/index.ts:6435-6440` (P892, at `26a102f16`) does not move.
- `server/postiz/`, `server/mcp-oauth.ts`, `server/auto-approve.ts`,
  `server/provider-tool-allow.ts` and
  `packages/phone-protocol/src/outbound.ts` do not change in
  `26a102f16..68e42e6e61`.

## The update to `741b0e8684` (after v0.1.198)

Batch 24 read three commits on `main` after the tag v0.1.198. No commit
changes a file of this feature. The research file has the section
"Changes up to `741b0e8684` (after v0.1.198)". This update has no new
proposal. Each line here is at `741b0e8684`.

**Notes for proposals that exist.**

- A connection of a Composio app now settles a routine question that
  names the app (`server/host/connect-card-settle.ts:51-84`). The names
  come from the 24 curated Composio apps only (`server/index.ts:11436`),
  and the settle skips each MCP sign-in card
  (`server/host/connect-card-settle.ts:36`). So a new sign-in to the
  posting service or to a hosted app does not settle a routine question
  (derived, not run). The quiet-run part of `7b94f66a10` can still settle
  it when a later run of the same routine ends with nothing new.
  P1707 of [`connected-apps.md`](connected-apps.md) proposes a stored link
  from the question to the app and the account. That link can also name
  an MCP server of this feature.
- The broker counts a new hosted MCP link by the address of the caller
  only (`cloudflare/composio-broker/src/grok-link.ts:61`). The note on
  P256 in `connected-apps.md` has the IPv6 gap (changed in v0.1.199: the
  gap is closed. See the section "The update to `551b3a887f` (v0.1.199
  and after)").

**Lines that moved.**

- `server/index.ts:14218` (the main finding and P365) does not move.
  `server/meetings/routes.ts:101` does not move.
- `server/index.ts:6435-6440` (P892) is `:6434-6439`.
- `server/chat-apps-mcp.ts:322-336` does not move.
- In `cloudflare/composio-broker/src/index.ts`, the link routes
  `:840-842` are `:841-843`.

## The update to `551b3a887f` (v0.1.199 and after)

Batch 25 read three broker commits: the broker part of `016ad5873d`
(v0.1.199), `68d1b50d7e` (after v0.1.199) and `96bbe8b7ef` (v0.1.199).
No commit changes a file of this feature. The research file has the
section "Changes up to `551b3a887f` (v0.1.199 and after)". This update
has no new proposal. Each line here is at `551b3a887f`.

**Notes for proposals that exist.**

- The broker counts a new hosted MCP link of an IPv6 caller by its /64
  (`cloudflare/composio-broker/src/common.ts:78-92`;
  `cloudflare/composio-broker/src/grok-link.ts:60-62`). So the IPv6 gap
  of the note from batch 24 is closed for the addresses that Cloudflare
  sends (derived, not run). We run no broker (D12). The note on P256 in
  [`connected-apps.md`](connected-apps.md) has the rule for a limit of
  ours by address.
- The routes of a Composio card moved to `server/routes/connectors.ts`
  (`2501e7f04d`), with no change of behaviour. A sign-in to the posting
  service or to a hosted app still does not settle a routine question.

**Lines that moved.**

- `server/index.ts:14218` (the main finding and P365) is `:14270`.
  `server/meetings/routes.ts:101` does not move.
- `server/index.ts:6434-6439` (P892) is `:6433-6438`.
- `server/index.ts:11436` is `:11435`. `server/index.ts:14646` and
  `:14705` are `server/routes/connectors.ts:70-71` and `:161-162`.
- In `cloudflare/composio-broker/src/index.ts`, the link routes
  `:841-843` are `:840-842`. In `grok-link.ts`, the limit `:61` is
  `:60-62`.
- `server/chat-apps-mcp.ts:322-336` does not move.

## The update to `3597bf62b6` (v0.1.200 and v0.1.201)

Batch 26 read four commits: `3d05444ccd` and `1b9ba67698` (v0.1.201),
`d60a95ba58` and `8a0971f7ff` (v0.1.200). No commit changes a file of
this feature. The research file has the section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". The new proposal is P1841. The main
session gives the P-number. Each line here is at `3597bf62b6`.

### New proposals

- **P1841 (decision, with P1053 and P1841 of `connected-apps.md`). One rule
  for the connection actions of a bot, on each path to an app.** A bot
  can ask for a connection, and it never removes one, on the Connected
  apps path and on a custom MCP server that gives the same apps. If the
  author chooses option b or c of P1053, the same decision function
  refuses a removal tool of that server.
  - **Problem in the reference:** v0.1.201 sets
    `enable_connection_removal: false` only in the Sessions that the
    server and the broker make (`server/composio-session.ts:184`;
    `cloudflare/composio-broker/src/index.ts:195`). Composio Connect is a
    hosted MCP server with no Session of the reference, so the new rule
    does not reach it (derived, not run). The release problems: "A secret
    or an access right in the wrong place" and "The approval model
    changed". Section 6 of `changelog.md` has other pairs of paths with
    two sets of rules.
  - Why: better than the reference. A rule about what a bot may do to a
    person's accounts does not depend on the path.
  - Source: `server/composio-session.ts:183-184`;
    `cloudflare/composio-broker/src/index.ts:194-195`;
    `src/lib/hosted-mcp-apps.ts:107-116` (at `54a74441f`).

### Notes for proposals that exist

- **P1053.** The two paths to the person's Composio apps now differ also
  in removal (P1841). The @ tag of v0.1.200 names only Composio toolkits
  (`server/system-prompt.ts:284-296`), so it does not help a bot that
  reaches the apps through Composio Connect.
- **P365 and P366.** The outbound hold of the Composio path is at
  `server/index.ts:14236`, and the meeting caller is at
  `server/meetings/routes.ts:98`. In the thread of a routine script, the
  hold now refuses a send that needs a card (`server/outbound-hold.ts:55-57`,
  `36f5e324bc`). A custom MCP send has no hold, so this refusal does not
  reach it (derived, not run). [`automations.md`](automations.md) owns
  the routine scripts.

**Lines that moved.** From `551b3a887f` to `3597bf62b6`:

- `server/index.ts:14270` (the main finding and P365) is `:14236`.
  `server/meetings/routes.ts:101` is `:98` (`fc917b752e`).
- `server/index.ts:6433-6438` (P892) is `:6423-6428`.
- `server/index.ts:11435` is `:11415`.
- `server/chat-apps-mcp.ts:322-336` is `:323-337`.
- `server/routes/connectors.ts:70-71` and `:161-162` do not move.
