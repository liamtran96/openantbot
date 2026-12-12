# Plan: Bot contact cards

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. This update
covers only the range `eb9059671..26a102f16`. The file was last updated at
`54a74441f`, and the commits from `54a74441f` to `eb9059671` are not read.

Updated on 2026-12-07 (batch 23) to commit `68e42e6e61`, the tag v0.1.198.
The SDK coding engine may now control this computer on a Full access turn
(`b1eed9b1cb`, v0.1.196). P1454 is corrected and still stands. The lines
that moved are corrected in place. No new proposal.

Updated on 2026-12-08 (batch 24) to commit `741b0e8684`, after v0.1.198.
The contact cards and the approval rules did not change. P1454 stands; the
new facts and the moved lines are in the section "Notes from batch 24". No
new proposal.

Updated on 2026-12-09 (batch 25) to commit `551b3a887f`, after v0.1.199.
The cards and the approval rules did not change. P343 gets a new fact, in
the section "Update to `551b3a887f` (v0.1.199 and after)". No new
proposal.

Updated on 2026-12-12 (batch 26) to commit `3597bf62b6`, the tag v0.1.201.
The cards and the approval rules did not change. The owner's paired phone
can now give a bot MCP servers and raise its level, so P341 and P344 get
new facts, in the section "Update to `3597bf62b6` (v0.1.200 and
v0.1.201)". No new proposal.

The proposals from the research file
[`../research/features/bot-contact-cards.md`](../research/features/bot-contact-cards.md)
(batch 7, reference commit `96ff84455`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 10 and 16, and a note to D12.
- **State:** all open.
- **The main finding:** a contact card (AgentMail, AgentPhone, Vapi, Telnyx)
  is one row of one table, with no server code of its own. It makes a custom
  MCP server at a fixed address (`src/lib/hosted-mcp-apps.ts:15-17`,
  `:29-107`). A key card stores the key as a clear-text header in
  `config.json` and its backups (`server/config-backup.ts:13-16`,
  `server/vault/mcp-keys.ts:95`). At Full access, the bot's "Sending on your
  behalf" rule is never read, so a call or a number purchase goes out with
  no question (`server/auto-approve.ts:112-114`).

## Proposals

- **P341 (plan, step 10, extends P112). One send rule on every path.** The
  one decision function reads the bot's `outbound` rule for every tool, also
  on the engine permission path. At Full access with the rule `ask`, a send
  waits. A driver that cannot ask at Full access gets no outbound tools at
  that level, or runs them through our proxy. Same rule as P366.
  - Why: in the reference, the bot rule does not apply to contact-card
    tools. At Full access with `ask`, a call, a text or a number purchase
    goes out with no question (fails open). Below Full access with `allow`,
    a card still shows. The card texts promise that the rule applies.
  - Source: `server/auto-approve.ts:112-114`;
    `server/drivers/claude.ts:953-957`, `:1094`;
    `server/outbound-hold.ts:33-37`, `:54`, `:111`;
    `packages/phone-protocol/src/outbound.ts:2-3`, `:115-120`;
    `src/locales/en.json:43`, `:45`, `:47`, `:49`, `:3586`.
- **P342 (plan, step 16, extends P140). The tools of a hosted card fail
  closed.** Each hosted card row lists its known read tools. Every other
  tool of that server counts as outbound. See also P365.
  - Why: the reference decides "outbound" from words in the tool name. An unknown verb is not outbound, so the rule fails open. A
    tool that the service renames stops asking with no warning.
  - Source: `packages/phone-protocol/src/outbound.ts:14-47`, `:94-105`,
    `:43`; `shared/outbound.test.ts:29-38`, `:69-75`.
- **P343 (plan, step 16, extends P19 and P232). Test a card key before the
  save, and keep it in the keychain.** The probe takes the key in memory.
  The entry is saved only after a pass. The server entry holds only a
  reference to the key, so the settings file and its backups hold no key.
  - Why: the reference saves the key before the test, so a refused key
    stays in clear text. The key is a literal header value in `config.json`
    and in 10 backups. Disconnect does not remove it from the backups. The
    desktop moves model keys to its encrypted store, but not MCP headers.
  - Source: `src/components/McpServersPanel.tsx:427-435`;
    `scripts/verify-bot-contact-cards.ts:69`;
    `server/config-backup.ts:13-16`;
    `electron/workspace-credentials.mjs:3-31`, `:40-53`;
    `server/vault/mcp-keys.ts:95`; `server/mcp-registry.ts:18-20`;
    `docs/custom-mcp-servers.md:600-601`.
- **P344 (plan, step 16, extends P243). A new hosted card reaches no bot
  until the person chooses.** When the person connects a card that spends
  money, it is not granted to the bots that use "every enabled server". The
  person picks the bots. Same choice as P373.
  - Why: in the reference, a bot with no `mcpServers` list gets every server
    that is on. So a Vapi or Telnyx key reaches each such bot with no other
    step.
  - Source: `src/components/McpServersPanel.tsx:586-591`;
    `src/locales/en.json:30`; `server/routes/bot-patch.ts:352-374`;
    `src/components/bot-settings/AccessSection.tsx:131-134` (cited in
    `custom-mcp-servers.md` section 3.6).
- **P345 (plan, step 16, and a note to D12, extends P234 and P244). Put the
  cards in the plan.** Key cards (Vapi, Telnyx) go in the first version of
  step 16, because they need only headers. Sign-in cards (AgentMail,
  AgentPhone) wait for OAuth (P244). D12 gets a note: hosted cards are table
  rows on the custom MCP path, with no server code of their own. See also
  P369 and P376.
  - Why: the commit that adds the cards changes no server file. D12 names two ways (custom MCP servers and Composio), and
    the cards are a third kind on the first way.
  - Source: `src/lib/hosted-mcp-apps.ts:29-107`, `:15-17`, `:27-28`;
    `git show --stat 9d2549a8d`; ours: `docs/decisions.md:272-300`.
- **P346 (plan, step 16). "Connected" means that the last test passed.**
  Store the time and the result of the last test. Show "key refused" after
  a 401 at a call. See also P372.
  - Why: the reference reads only the header name `Authorization`, so a
    wrong or revoked key still shows "Connected".
  - Source: `src/lib/hosted-mcp-apps.ts:140-150`, `:145`.
- **P347 (plan, step 16). Disconnect deletes only a server that the card
  made.** Mark a card's server when the card makes it. Disconnect does not
  delete a server that the person added by hand at the same address. See
  also P370.
  - Why: the reference matches by address and deletes with no confirm.
  - Source: `src/components/McpServersPanel.tsx:395`, `:468-470`, `:487`,
    `:548`.
- **P348 (plan, step 16). A key card never asks for a sign-in.** The key
  test knows the kind of the card. The list view shows no sign-in button for
  a key server.
  - Why: in the reference, a 401 with OAuth metadata reads as "needs
    sign-in" before "keys refused". The list view shows "Connect Vapi" as a
    browser sign-in for a key server.
  - Source: `server/mcp-probe.ts:144-149`, `:213-218`;
    `src/components/McpServersPanel.tsx:713-714`, `:744-748`;
    `server/host/mcp-chat.ts:132-136`.
- **P349 (plan, step 16, extends P242). Mask the bare key too.** Mask both
  `Bearer <key>` and `<key>` in tool text and errors.
  - Why: the reference masks only the whole header value.
  - Source: `server/mcp-probe.ts:77-100`, `:208`.
- **P350 (plan, step 16). One copy of the card addresses.** The scripts and
  the tests read the card table.
  - Why: the reference has three copies of the addresses, which can drift.
    A moved address leaves an old server that is no longer a card.
  - Source: `src/lib/hosted-mcp-apps.ts:53-82`, `:117-128`;
    `scripts/verify-bot-contact-cards.ts:10`; `scripts/verify-whop.ts:10-11`.

## Proposals from v0.1.190 (P1167 to P1169)

From the section "Changes up to `54a74441f` (v0.1.190)" of the research
file. The four contact cards did not change. Each line of the reference
here is at `54a74441f`. The labels P1167 to P1169 are temporary. The main
session gives the P-numbers.

- **P1167 (plan, step 16, better than the reference, with P244). The OAuth
  setting of an MCP server is one of two kinds.** `Registered { client_id,
  secret, redirect, scopes }` or `Dynamic { scopes }`. The window and the
  team check match on the kind, not on a field that is present or absent.
  - **Problem in the reference:** the client ID became optional, and its
    absence now changes the meaning of the secret, the return address and
    the scopes (`server/mcp-registry.ts:256-257`, `:290-296`). The first
    commit (`8f0a3e130`) let any OAuth block skip the team check that
    keeps a personal key private. A second commit (`77c60ec6e`) had to add
    the client ID to that check (`src/components/McpServersPanel.tsx:282`).
    Between them, a personal key of a member could become a key of the
    team. The release problem: "A secret or an access right in the wrong
    place" (v0.1.113, v0.1.128, v0.1.181).
  - Ours: a Rust enum in `bot-protocol`. The team check takes the enum, so
    a new field cannot skip it.
  - Source: `server/mcp-registry.ts:256-257`, `:290-296`, `:310-312`;
    `server/mcp-oauth.ts:582-584`; `src/components/McpServersPanel.tsx:282`.
- **P1168 (plan, step 16, better than the reference, a judgment call). The
  card table checks the reserved names when it is built.** No card id is
  a reserved MCP name. A test over the table fails when one is.
  - **Problem in the reference:** the list of reserved names is apart from
    the card table, and only one test of one card links them
    (`src/lib/hosted-mcp-apps.test.ts:62-68`). A new card with a reserved
    id (for example `composio`) would take the name of a built-in bridge.
    No release names this. It is a judgment call.
  - Ours: the test loops over each row of `bot-protocol::mcp::hosted` and
    each reserved name.
  - Source: `src/lib/hosted-mcp-apps.ts:29-117`;
    `src/lib/hosted-mcp-apps.test.ts:62-68`.
- **P1169 (plan, step 16, follows the reference). The card of the person's
  own Composio account.** Follow the reference of v0.1.190: a ninth
  hosted card, "Composio Connect" (`https://connect.composio.dev/mcp`),
  a sign-in card with a neutral glyph. It is not a contact card. Its id
  `composio-connect` is not the reserved `composio` of the built-in bridge.
  - Why: follows the reference. The person connects an own Composio
    account as one MCP server, apart from the bridge.
  - Open: our plan has no Composio bridge yet (`connected-apps.md`). The
    author decides if the card table of step 16 takes this row.
  - Source: `src/lib/hosted-mcp-apps.ts:107-116`;
    `src/lib/hosted-mcp-apps.test.ts:62-68`.

## New facts from v0.1.190 for proposals that exist

- **The main finding.** Note (v0.1.190): the table is now
  `src/lib/hosted-mcp-apps.ts:29-117`, with nine cards. The four contact
  cards do not change.
- **P350.** Note (v0.1.190): `hostedMcpApp` moved from `:117-128` to
  `:129-140`. The proposal does not change.
- **P244 (OAuth).** The client ID is now optional in the reference. See
  P1167.

## New proposals from the update to `26a102f16` (v0.1.195)

From the section "Changes up to `26a102f16` (v0.1.195)" of the research
file. Each line of the reference here is at `26a102f16`.

- **P1454 (plan, step 10 and step 16, better than the reference, extends
  P341). An engine that sends no approval request gets no person's MCP
  server below Full access.**
  - Problem in the reference: the SDK coding engine (v0.1.194) is built on
    the ACP driver, so it mounts the person's own MCP servers, the contact
    cards with them (`server/drivers/grok-build/driver.ts:195-196`, now
    `:197-198`,
    `server/drivers/acp/capabilities.ts:8`,
    `server/drivers/turn-mcp.ts:43-55`). But "the SDK raises no approval
    requests" (`server/drivers/grok-build/driver.ts:62-63`, `:203`). The
    reference turns off only the control of the local computer for this
    reason (`:204`). Since v0.1.196 (`b1eed9b1cb`) that control is off
    only below Full access: the driver sets `localComputerFullAccessOnly:
    true` with the same security comment (`grok-build/driver.ts:170-171` at
    `68e42e6e61`), and `localComputerAllowed` allows a `"full-access"`
    engine only on a Full access turn (`server/local-routing.ts:16-19`).
    The person's MCP servers stay mounted at each level
    (`server/drivers/acp/capabilities.ts:8`). So at Ask a Vapi call, a Telnyx text or a number
    purchase goes out with no "Approval needed" card, and it never reaches
    `autoVerdict` or the outbound guard (`server/auto-approve.ts:119`). The
    server mounts the person's servers for each engine with the capability
    `customMcp`, with no condition on the level (`server/index.ts:7766-7768`,
    `:7765-7767` at `68e42e6e61`). The
    release problem: "The approval model changed" (section 6 of
    `changelog.md`). The release v0.1.194 says that this engine has no
    approval cards. The rule of v0.1.176, a saved approval is "never
    remembered for anything that sends, posts or moves money", does not
    help when no request is made.
  - Ours: a driver capability says if the engine sends approval requests
    (`AGENTS.md`: engine behaviour is gated by capability flags). Below Full
    access, a turn on an engine without it does not mount the person's MCP
    servers, and the bot is told why. P341 then has one send rule for each
    engine that can ask.
  - Options: (a) no person's MCP server below Full access on such an
    engine (this proposal); (b) mount only the tools that the outbound rule
    does not flag; (c) follow the reference and trust the reviewer of the
    engine.
  - Source: `server/drivers/grok-build/driver.ts:62-66`, `:195-196`,
    `:203-204` at `26a102f16`; at `68e42e6e61` `:62-66`, `:197-198`,
    `:170-171`; `server/drivers/acp/capabilities.ts:8`, `:17`;
    `server/local-routing.ts:16-19`; `server/drivers/turn-mcp.ts:43-55`;
    commits `b9f47c2692`, `08555d2757`, `b1eed9b1cb`.
  - Note (batch 23): the reference now applies the same idea as this
    proposal to the control of this computer. A capability value
    (`"full-access"`) says that the engine raises no approval requests, and
    the server allows the risky surface only at Full access
    (`server/contracts.ts:302-304`). It does not apply the idea to the
    person's MCP servers. So the proposal stands, and option (a) can follow
    the shape of `localComputerFullAccessOnly`.

## New facts from v0.1.195 for proposals that exist

- **P341 (one send rule on every path).** Not overtaken. The Claude engine
  now runs on the Agent SDK (`963b643762`). At Full access it still runs in
  `bypassPermissions` (`server/drivers/claude.ts:676-680`, `:858-859`),
  so no request is made. Below Full access the request comes from the SDK
  callback `canUseTool` (`:1014`, `server/drivers/claude-asks.ts:117`), not
  from `--permission-prompt-tool`. The citations `claude.ts:953-957` and
  `:1094` are at `96ff84455`. P1454 adds the SDK coding engine.
- **P344 (a new hosted card reaches no bot).** Not overtaken, and wider. A
  bot can now use every server of the install, up to 100, not 20
  (`server/mcp-registry.ts:117`, `:120-122`; `server/routes/bot-patch.ts:400-402`,
  `:424-426` at `68e42e6e61`).
  On a Team Cloud, a new sign-in card becomes the person's own at its first
  sign-in, but a key card stays the team's, because its key is a header
  value (`server/host/team-connections-host.ts:109-112`, `:516-519`). So a
  Vapi or Telnyx key still reaches each bot of the team with no list.
- **P1167 (the OAuth block).** No change of behaviour. The lines moved at
  `26a102f16`: the OAuth block with only scopes is at
  `server/mcp-registry.ts:273-278` (20 lines up, after the limit of 20 for
  each bot was removed), and the metadata fields `client_id` and
  `token_endpoint_auth_method` are at `server/mcp-oauth.ts:589`, `:591`.
- **P343 (test a key before the save).** No change. The probe now removes
  each provider key in all letter cases (`server/mcp-probe.ts:65`).

## Notes from batch 24 (`741b0e8684`)

From the section "Changes up to `741b0e8684` (after v0.1.198)" of the
research file. Each line of the reference here is at `741b0e8684`.

- **P1454.** Not overtaken. The cited lines moved:
  `server/drivers/grok-build/driver.ts:62-66` → `:72-76`, `:170-171` →
  `:194-195`, `:197-198` → `:225-226`; `server/index.ts:7765-7767` →
  `:7764-7766`; `server/contracts.ts:302-304` → `:303-305`;
  `server/local-routing.ts:16-19` → `:17-20`. New facts:
  - The comment above the mount of the person's servers says "every call
    rides the normal permission flow" (`server/index.ts:7763`). The SDK
    coding engine has no such flow, so the comment is not true for it
    (inferred, no test). Ours: a test, not a comment, holds this rule.
  - `93a473ee5d` adds the Full-access check of This computer in two more
    places: the settings route refuses This computer on such an engine
    below Full access (`server/routes/bot-patch.ts:670-675`), and a turn
    skips a sticky This computer (`server/local-routing.ts:22-29`,
    `server/index.ts:8013-8016`). The person's MCP servers still get no
    such check. Option (a) of P1454 can use the same capability value.
- **P341.** No change. `server/auto-approve.ts` and
  `server/outbound-hold.ts` have no diff in the range. The Claude lines
  `claude.ts:676-680`, `:858-859` and `:1014` did not move.
- **P344.** No change. `server/routes/bot-patch.ts:424-426` at
  `68e42e6e61` is now `:425-427` (one import line).

## Update to `551b3a887f` (v0.1.199 and after)

From the section "Changes up to `551b3a887f` (v0.1.199 and after)" of the
research file. Each line of the reference here is at `551b3a887f`. The
approval files have no diff in the range, so P341, P342, P344 to P350,
P1167 to P1169 and P1454 do not change.

- **P343 (test a key before the save, and keep it in the keychain).**
  Stronger. Each save of `config.json` first writes a dated copy of the
  file as it was (`server/config.ts:953`). So the Disconnect of a key card
  puts the key into one more copy, and the key stays on disk until ten
  later saves push that copy out (`server/config-backup.ts:16`,
  `:141-153`). Since `a0a5de52d4` the prune also keeps the copy that a
  restore reads (`:145-146`). With P343 no copy holds a key, so this does
  not apply to ours.
- **P1454.** Not overtaken. The cited lines moved:
  `server/index.ts:7764-7766` → `:7763-7765`, `:7763` → `:7762`,
  `:8013-8016` → `:8012-8015`. The files
  `server/drivers/grok-build/driver.ts`, `server/contracts.ts`,
  `server/local-routing.ts` and `server/drivers/acp/capabilities.ts` have
  no diff in the range.
- **P341.** No change. The Claude lines `server/drivers/claude.ts:676-680`,
  `:858-859` and `:1014` did not move.
- **P244 (OAuth, border).** A Test of a sign-in card now renews a refused
  token once before it signs the person out
  (`server/host/mcp-config.ts:292-297`, `6dc967dce3`). The facts belong to
  `custom-mcp-servers.md`.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

From the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" of
the research file. Each line of the reference here is at `3597bf62b6`.
The approval files `server/auto-approve.ts`, `shared/outbound.ts`,
`packages/phone-protocol/src/outbound.ts`, `server/drivers/turn-mcp.ts`,
`server/drivers/acp/capabilities.ts`, `server/contracts.ts` and
`server/local-routing.ts` have no diff in the range, so P342, P343, P345
to P350, P1167 to P1169 and P1454 do not change.

- **P344 (a new hosted card reaches no bot until the person chooses).**
  Stronger. The owner's paired phone can now send `mcpServers` for a bot
  (`server/request-auth.ts:681-683`; test
  `server/routes/bot-patch.test.ts:934-935`, `372ee8c9fb`). A new name in
  the list counts as "loosened" (`server/routes/bot-patch.ts:737-740`),
  but that guard reads only an originless loopback caller (`:742-750`).
  So a second device can grant a Vapi or Telnyx server with no other
  step. The `mcpServers` field and its cap are now at `:416-428`.
- **P341 (one send rule on every path).** Stronger, and three new facts.
  - The same phone can raise the bot to Full access
    (`server/routes/bot-patch.test.ts:930-931`). At Full access the card
    tools still go out with no question: `autoVerdict` approves each tool
    at Full access before its outbound guard, and it never reads the
    bot's rule (`server/auto-approve.ts:117`, `:119`; the cite `:112-114`
    of this file is at `96ff84455`).
  - The program's own hold now refuses at once in the thread of a routine
    script, because nobody watches that thread
    (`server/outbound-hold.ts:56-57`, `36f5e324bc`). This is one more
    path of the rule that P341 must cover: a send with nobody to ask
    gets a typed refusal, not a card that waits.
  - The research said that only `server/outbound-hold.ts` reads the rule.
    The connector gate of bot pages reads it too
    (`server/connector-gate.ts:202`, since `3529752e96`, before this
    range). It is not on the contact-card path. The readers in
    `outbound-hold.ts` are now `:55` and `:113`.
- **P1454.** Not overtaken. The cited lines moved:
  `server/index.ts:7763-7765` → `:7752-7754`, `:7762` → `:7751`,
  `:8012-8015` → `:8001-8004`;
  `server/drivers/grok-build/driver.ts:72-76` → `:74-78`, `:194-195` →
  `:206-207`, `:225-226` → `:237-238` (from `741b0e8684`). The SDK coding
  engine still "raises no approval requests" (`driver.ts:75`).
