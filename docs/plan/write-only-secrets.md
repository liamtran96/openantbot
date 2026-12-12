# Plan: Secrets are write-only

The proposals from the research file
[`../research/features/write-only-secrets.md`](../research/features/write-only-secrets.md).
The steps, the pull requests and the order are in
[`README.md`](README.md). The author decides each proposal. Then it
becomes a decision, a pull request or a choice, and its text leaves this
file.

- **Steps:** 6, 7, 9.
- **State:** open. No proposal is decided.
- **Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** New
  proposal P1549 and new facts are in the part "New proposals from the
  update to `26a102f16` (v0.1.195)" at the end. The lines of the parts at
  `eb9059671` are now at `26a102f16`.
- **Updated on 2026-12-07 (batch 23) to commit `68e42e6e61`, the tag
  v0.1.198,** with the notes of batches 20, 21 and 22. No new proposal.
  New facts and the lines that moved are in the part "Update to
  `68e42e6e61` (v0.1.198), batch 23" at the end.
- **Updated on 2026-12-07 (batch 24) to commit `741b0e8684`** (after
  v0.1.198, no tag). New proposal P1702, new facts and the lines that moved
  are in the part "Update to `741b0e8684` (after v0.1.198)" at the end.
- **Updated on 2026-12-09 (batch 25) to commit `551b3a887f`** (after
  v0.1.199). New proposal P1787 (the main session gives its P-number), new
  facts for P40, P1549, P20 and P1184, and the lines that moved are in the
  part "Update to `551b3a887f` (v0.1.199 and after)" at the end.
- **Updated on 2026-12-11 (batch 26) to commit `3597bf62b6`** (the tag
  v0.1.201). New proposals P1854 and P1855 (the mask of held secrets), new
  facts for P1184 and P20, and the lines that moved are in the part
  "Update to `3597bf62b6` (v0.1.200 and v0.1.201)" at the end. The
  catch-up after batch 26 adds new facts for P1549, P1185 and P1787 to
  that part. No new proposal.

## Proposals

- **P19 (step 6). The API key is in the keychain only.** The `keyring` crate. The
  settings file has no key, so a backup or a copy has no key. Record Windows
  as a decision: the Credential Manager holds the key, and a file mode has no
  effect there. Check the license of `keyring` first.
  - Why: the reference keeps keys in three places, and a removed key comes
    back at the next start.
  - Source: `write-only-secrets.md` 8.3, 8.4.
    `file-modes-atomic-writes-redaction.md` 8.6, 8.7.
    `electron/workspace-credentials-save.node-test.mjs:1-5`.
  - Changes: answers the choice of the key. A new decision.

- **P20 (step 6). A secret type that cannot leave.** `Secret` (or
  `secrecy::SecretString`) has no `Serialize` and no readable `Debug`. Its
  constructor trims, and refuses an empty value or whitespace inside. The
  window gets a separate status type with one `bool`, and no last four
  characters.
  - Why: a Tauri command that returns a key does not compile. The reference
    sends `last4`, and its comment says "booleans only".
  - Source: `write-only-secrets.md` 8.1, 8.2, 8.6.
    `server/routes/config.ts:135`.
  - Changes: PR 6.5, PR 7.6.

- **P21 (step 6). A change to a key is an enum.** `Keep`, `Set(Secret)`, `Remove`.
  - Why: in the reference a missing field means "keep" and `""` means
    "remove", and `""` stays in the file.
  - Source: `write-only-secrets.md` 8.5.
  - Changes: PR 7.6.

- **P32 (step 7). A new key replaces one registry entry.** The save replaces only the
  entry that uses the key, and stops its running turn with a reason. Compare
  a version number, not a copy of the key.
  - Source: `write-only-secrets.md` 8.7. `server/config.ts:654-678`.
  - Changes: PR 7.6.

## Notes for later steps

No decision now. "Accept" for a row means: keep it as a choice of its
step when that step is split into pull requests.

| # | Step | Note | Source |
|---|---|---|---|
| P40 | 9 | Give a key only to the child process of an engine, never to our own environment | `write-only-secrets.md` 8.8 |

## Update to `54a74441f` (v0.1.190)

From the section "Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/write-only-secrets.md`](../research/features/write-only-secrets.md).
It reads the commits from `fa1a92378` to `54a74441f` (2026-12-01, the tag
v0.1.190). `fa1a92378` and the commits after it are first in the tag
v0.1.190, because v0.1.188 and v0.1.189 have no tag. The research file was
read at `3aec210`, and the commits from `3aec210` to `fa1a92378` are not
read yet. Each line number in this section is at `54a74441f`. The proposals
have the labels P1183, P1184, P1185, P1189, P1190 and P1196. The main session
gives the P-numbers.

### New proposals

- **P1185 (step 6). One table of secret fields.** Each row has the path
  in the settings, the keychain entry, the status slot and the check before
  the save. The redaction list, the strip list of a child, the status of
  the window and the store come from that table. A test checks that each
  field of the secret type is in it.
  - Kind: better than the reference. A judgment call: no release of
    `changelog.md` section 5 names a key that one list missed.
  - **Problem in the reference:** one new key is added by hand to about ten
    lists in eight files. The Cartesia key of v0.1.190 is an example
    (`electron/workspace-credentials.mjs:20`,
    `electron/credential-patch.mjs:22`, `server/config.ts:710`, `:756`,
    `server/credential-env.ts:27`, `electron/diagnostics.mjs:28`,
    `server/key-hint.ts:22`, `server/routes/config.ts:635`,
    `src/components/keys/key-catalog.ts:162-166`). A list that misses a key
    sends it to a child process, to a diagnostics report or to
    `config.json`. That is the theme "A secret or an access right in the
    wrong place" (v0.1.19, v0.1.101, v0.1.181), but those releases do not
    say that a missed list was the cause.
  - Source: the research file, section "Changes up to `54a74441f`", item 1.
- **P1183 (step 7, with P20). Each value of a custom request header is
  write-only.** The window gets the name of the header and `configured`
  only, never a value. The person does not decide if a value is secret.
  - Kind: better than the reference.
  - **Problem in the reference:** an admin gets back the value of each
    header that the reference does not see as sensitive. When the person
    does not tick "secret", a guess from the name and the value decides
    (`server/drivers/openai-compat-headers.ts:91-93`, `:220-240`). So a
    token with an unusual name and shape is shown again in the window. The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.154; and v0.1.182, where the reference also stops a publish only
    on "anything that looks like a key or token").
  - Source: `server/drivers/openai-compat-headers.ts:91-93`, `:220-240`,
    `server/index.ts:11624`.
- **P1184 (step 5, with the redaction of step 6). The chat driver masks
  each known secret value in each text that it returns.** The values are
  the API key and each secret header. The texts are the reply, the answer
  of a helper call and each error. An error of a provider becomes fixed
  words from its status code, and its body is not shown.
  - Kind: better than the reference for the key. The fixed words follow
    the reference.
  - **Problem in the reference:** the helper call `generateText` masks the
    secret header values in its answer and its error, but not the API key
    (`server/drivers/openai-chat.ts:938`, `:945-947`). A provider can repeat
    the key in the body of an error (research section 8, point 9). The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.154, streamed text masked only "once the message is saved").
  - Follow: the Cartesia client cancels the body of an error and gives
    only the status. Its comment says: "Remote errors can echo a credential
    or private transcript" (`server/tts/cartesia.ts:26-33`).
  - Related: point 9 of section 8 of the research file.
- **P1190 (step 5). A credential belongs to the address it was saved
  for.** A change of the address of a model server to another origin
  removes its key and its secret headers. A request that carries a
  credential header refuses a redirect.
  - Kind: follows the reference. To refuse a redirect also for the
    `authorization` request with no custom header is a judgment call: the
    reference leaves that request to the rule of `fetch`, and this was not
    checked.
  - Source: `server/openai-compat-endpoints.ts:83-93`,
    `server/drivers/openai-compat-headers.ts:316-325`,
    `server/drivers/openai-chat.ts:248`, `server/tts/cartesia.ts:16`, `:20`.
- **P1189 (later, with the first sign-in to a provider). A token set from
  an OAuth sign-in is a secret like a key.** It goes to the keychain (P19).
  The window gets the state, the account and the scopes, never a mask with
  the last four characters. One function gives the bearer for a call: it
  checks the scope before the call, and after a 401 it tries one time with
  a renewed token. The tokens go into the redaction list when they load.
  When the store cannot be read, it keeps a typed state and the old data,
  and a new sign-in does not write over it.
  - Kind: follows the reference, with the failed read made better.
  - **Problem in the reference:** an unreadable `boat-sign-in.json` reads as
    "no connection", and the next sign-in writes over it
    (`server/boat-sign-in-store.ts:88-100`,
    `server/boat-sign-in.ts:198-210`). The release problem: "A file written
    over after a failed read" (v0.1.103, v0.1.107, v0.1.151). The loss is
    small: the person can sign in again.
  - Related: P1180 in
    [`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md)
    is the general rule for a store that cannot read its file. If the
    author accepts P1180, the failed-read part of P1189 follows from it, and
    P1189 keeps only the token rules.
  - Follow: `server/boat-call.ts:69-100` (one bearer function, the scope
    check at `:78-80`, one more try at `:92-97`);
    `server/boat-sign-in.ts:184-191` (the tokens in the mask);
    `src/components/keys/key-catalog.ts:173-174` (a sign-in alone is not a
    saved key).

### Notes for later steps

| # | Step | Note | Source |
|---|---|---|---|
| P1196 | 7 | Follow the reference: the key field ignores Enter while an input method composes, so a half-typed key is not saved | `src/components/keys/KeyRow.tsx:315-329` |

### New facts for the proposals that exist

- **P20** (a secret type): the type covers also the value of a custom
  header (P1183) and a field that only the file sets and that can hold a
  credential, such as a DevTools address. The reference never returns that
  address and gives the window only `attachedChrome: true`
  (`server/browser/config.ts:34`, `server/host/browser.ts:562-564`). The
  schema of the reference now trims each saved key
  (`server/config.ts:44`; commit `88a285945`, in the unread gap before
  `fa1a92378`). The trim of P20 follows it.
- **P21** (a change is an enum): the reference names a "Sign in with Boat"
  connection by the mark `boat-sign-in` in the place of the key, for the
  check of a change of account. So the route must refuse a pasted key
  equal to the mark (`server/routes/config.ts:295`, `:298-300`). With our
  enum and a separate kind for a sign-in, no text in the key field has a
  second meaning.
- **P40** (a key only for the child of an engine): two more children of
  the reference lose the key variables. The Codex child of a Live call
  loses the workspace credential names and three key variables, and must
  report a ChatGPT account (`server/live-codex.ts:57-58`, `:179-180`). The
  server deletes `OMB_BOAT_SIGN_IN` from its own environment at once
  (`server/boat-sign-in-store.ts:41-43`).

### Lines that moved

From `3aec210` to `54a74441f`, for the citations of this file:

- `server/routes/config.ts:135` (P20) is now `:143`.
- `server/config.ts:654-678` (P32) is now `:617-641`.

## Update to `b73c43d5e` (v0.1.192)

From the section "Changes up to `b73c43d5e` (v0.1.192)" of
[`../research/features/write-only-secrets.md`](../research/features/write-only-secrets.md).
It reads the backend commits from `54a74441f` to `b73c43d5e` (2026-12-02,
the tag v0.1.192). Each line number in this section is at `b73c43d5e`.

### New proposals

- **P1236 (step 6). A log line about a bad setting value names the field and
  the kind of the value, not the value.**
  - Kind: better than the reference. This is a judgment call: no release
    names this case. The nearest theme of `changelog.md` section 5 is "A
    secret or an access right in the wrong place".
  - **Problem in the reference:** when `teammateSkills` or
    `maxTurnToolCalls` in `config.json` has a bad value, the server logs
    up to 80 characters of that value (`server/config-switches.ts:35`,
    `:41`, `:48`, `:52`). A key that the person pastes into the wrong
    field by hand goes to the log. The reload of the same commit range
    takes care not to quote the file (`server/config-reload.ts:28-30`), so
    the two parts follow different rules.
  - Ours: the warning says "`max_turn_tool_calls` is not a number (a
    string of 51 characters), using 200". The redaction of P1184 then has
    nothing to mask in it.
  - Options:
    - a. Follow the reference: show a short part of the value.
    - b. This proposal: never show the value.

### New facts for the proposals that exist

- **P20 and P1184** (a secret type, one redaction): the new reload of the
  settings file never quotes the file. It reports broken JSON as a line,
  a column and fixed words, because "a JSON.parse message can carry a
  piece of it, and config.json holds keys" (`server/config-reload.ts:28-30`,
  `:87-98`). The tests check that no key is in a reply
  (`server/routes/config-reload.test.ts:55`). The start-up load already
  said only "invalid JSON" (`server/config.ts:669-672`). This matches our
  rule "never log or persist secrets". (Changed at `741b0e8684`, see the
  section "Update to `741b0e8684`": the reply of the reload still has the
  schema message, and the reference now says that this message can show a
  value of the file.)
- **Hot reload of a credential:** the reload holds a changed credential
  for a restart when it changes what an engine would launch
  (`server/config-reload.ts:142`). Else it applies in memory at once.

### Lines that moved

From `54a74441f` to `b73c43d5e`, for the citations of this file:

- `server/index.ts:11624` is now `:11620`.
- `server/drivers/openai-chat.ts:248` is now `:247`, `:938` is now
  `:937`, and `:945-947` is now `:944-946`.

## New proposals from the update to `eb9059671` (v0.1.193)

From the section "Changes up to `eb9059671` (v0.1.193)" of
[`../research/features/write-only-secrets.md`](../research/features/write-only-secrets.md).
It reads the backend commits from `b73c43d5e` to `eb9059671` (2026-12-03,
the tag v0.1.193). Each line number in this section is at `eb9059671` (moved to `26a102f16` in batch 20). 

- **P1271 (step 6, with P21). A save writes only the fields that the
  change names. A built-in engine entry is stored as the changes of the
  person, never as a full copy.** The settings file keeps, for a built-in
  entry, only the fields that the person set. The load puts them over the
  built-in default. A test saves each built-in entry with an unrelated
  change, loads it again and checks that it is equal to the entry before
  the save.
  - Kind: better than the reference.
  - **Problem in the reference:** a save of any provider setting wrote the
    built-in ChatGPT plan entry without its sign-in mode. Its bots then ran
    "on the first Codex account's own login"
    (`server/instance-fleets.ts:93-94`; the commit text of `9244311672`
    says "same login, home and usage, shown under two names"). So a bot
    used the sign-in of another account, and its usage counted there. The
    save writes a copy of each built-in entry ("Materialize defaults",
    `server/config.ts:991-993`), but takes its `config` only from what the
    person saved (`:999-1001`). So the copy lost the default sign-in mode
    (`server/instance-fleets.ts:37`). The reference now adds that default
    for the `chatgpt` entry only (`server/config.ts:998-999`), repairs the
    entry at load (`server/instance-fleets.ts:95-108`) and moves the bots
    one time. The release problem: "A secret or an access right in the wrong
    place" (`changelog.md` section 5), which v0.1.181 names as "each bot
    reaches only its own AI account's sign-in, not other engines' or
    accounts' logins". The fix is in the tag v0.1.193. Its release note was
    not read.
  - Ours: the settings type of step 6.2 keeps an engine entry as a set of
    optional fields over a default that the code gives. The enum of P21
    (`Keep`, `Set`, `Remove`) applies to each field, so a field that a
    change does not name is `Keep`.
  - Options:
    - a. Follow the reference: the save writes a copy of each built-in
      entry, a special case keeps the default of one entry, and a repair
      at load fixes a known bad entry.
    - b. This proposal: store only what the person set, with the test of
      the save and load for each built-in entry.
  - Not verified: the one-time move of the bots
    (`server/chatgpt-plan-migration.ts`).

## New facts at `eb9059671` (v0.1.193) for proposals that exist

- **P19** (the API key in the keychain only): the reference now says in
  its own words what a bot can read on a server where the sandbox is off:
  "bots run beside the server, as its own user, able to read its settings
  and keys" (`shared/bot-sandbox.ts:5-6`, `server/bot-box/box.ts:382-383`;
  `3ef5c5b61e`). There `config.json` holds the keys in plain text. A key
  in the keychain is not in a file that a bot can read with the file
  tools of its engine.
- **P21** (a change is an enum): P1271 uses the enum for each field of an
  engine entry. The case of the reference: a save rewrote a field that the
  change did not name (`server/instance-fleets.ts:93-94`).
- **P1184** (the chat driver masks each known secret value): the reference
  fixed its held-secret list so that a cap never unmasks a live value
  (`server/secret-vault.ts:285-290`; `c08ab31bbb`). Before, the 201st live
  value pushed the first one out, and the first value was no longer
  masked. Follow the reference: a limit on the known values never drops a
  value that is still live. The reference now has no limit while all
  values are live (`:267`, `:285-290`).

### Lines that moved

From `b73c43d5e` to `eb9059671`, for the citations of this file:

- `server/index.ts:11620` (P1183, at `b73c43d5e`) is now `:11619`.
- `server/routes/config.ts` changed in three commits of other worktrees
  (`1df9e98efe`, `c2bd439cac`, `564862dfad`). Its cites in this file
  (`:143`, `:295`, `:298-300`) were not mapped.
- `server/config.ts:617-641` (P32) and `:669-672` do not move.
  `server/config-reload.ts` and `server/config-switches.ts` have no
  change.

## New proposals from the update to `26a102f16` (v0.1.195)

From the section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/write-only-secrets.md`](../research/features/write-only-secrets.md).
Each line number in this part is at `26a102f16` (the tag v0.1.195).

- **P1549 (step 9, with P1185 and P40). A test checks that each name that
  an engine reads as a key is a secret name, and the child environment is
  built from an allow list.** Each driver states the variable names it
  reads as a credential. A test fails when one of them is not a row of the
  table of P1185. The environment of a child is built empty and gets only
  the names the driver states (P40), so a missed name is left out, not
  passed.
  - Kind: better than the reference.
  - **Problem in the reference:** the SDK coding engine reads
    `GROK_BUILD_API_KEY` (`server/drivers/grok-build/credentials.ts:9`,
    `server/drivers/grok-build/bridge.ts:14`), but no strip list has it
    (`server/credential-env.ts:95-113` has `CURSOR_API_KEY` and
    `CURSOR_AUTH_TOKEN` only). So a `GROK_BUILD_API_KEY` set on the server
    reaches every other engine child, probe and MCP server. The bot box
    passes it too, by the prefix `GROK_` (`server/bot-box/env.ts:48-51`,
    `:73`). The engine itself deletes its names by exact spelling
    (`server/drivers/grok-build/driver.ts:147`, `:210`), while v0.1.194
    made the other strips work in every letter case
    (`server/credential-env.ts:69-75`). Release problem: "A secret or an
    access right in the wrong place" (`changelog.md` section 5; v0.1.19,
    v0.1.101, and v0.1.194: "a provider key written in lower case [...] is
    kept away from engine tools").
  - Options:
    - a. Follow the reference: a strip list by hand, and one strip helper
      that ignores the letter case.
    - b. The test of the names, and an environment built from an allow
      list. (Recommended.)
  - Our design for b: `bot-engine` starts each child with
    `Command::env_clear()` and adds the names of `EngineSpec::env_names`.
    On Windows the names compare without case. A unit test walks every
    `EngineSpec` and checks its credential names against the secret table.

## New facts at `26a102f16` (v0.1.195) for proposals that exist

- **P1185** (one table of secret fields): P1549 is a case that a list by
  hand missed, so P1185 is no longer only a judgment call. The new MiniMax
  key went into the lists by hand again (`server/credential-env.ts:8`,
  `server/config.ts:683`, `:740`; `03369a9ec0`).
- **P40** (a key only for the child of an engine): the reference still
  writes keys into the environment of the server and strips them from
  each child. v0.1.194 had to make the strip ignore the letter case for
  Windows (`server/credential-env.ts:69-71`). Exact-name deletes stay for
  the Claude account keys (`server/drivers/claude.ts:115-119`, `:124`) and
  the Codex plan token (`server/drivers/codex.ts:230-232`).
- **P21** (a change is an enum): a removed MCP server now revokes its
  broker tokens at the save (`server/bot-box/broker-mcp.ts:34-39`), and a
  changed research key stops a running call (`server/routes/x-research.ts:138-143`).
  Both read the change from a compare of the old and new values. An enum
  of the change gives the same answer without a compare. (Changed at
  `741b0e8684`, see the section "Update to `741b0e8684`": a reload also
  revokes, and the compare ignores `resultBudget`.)

### Lines that moved

From `eb9059671` to `26a102f16`, for the cites of this file outside the
parts at `eb9059671` (corrected in place). The map starts from the line at
`eb9059671`.

- `server/config.ts`: `:44` is `:45`, `:617-641` is `:620-644`, `:654-678` is `:657-681`, `:669-672` is `:672-675`, `:710` is `:713`.
- `server/credential-env.ts`: `:27` is `:28`.
- `server/drivers/openai-chat.ts`: `:248` is `:253`, `:938` is `:974`.
- `server/host/browser.ts`: `:562-564` is `:571-573`.
- `server/index.ts`: `:11620` is `:11615`, `:11624` is `:11619`.
- `server/live-codex.ts`: `:57-58` is `:61-62`.
- `server/routes/config.ts`: `:135` is `:137`, `:295` is `:298`, `:635` is `:638`.

## Update to `68e42e6e61` (v0.1.198)

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference below is at
`68e42e6e61`. This update has no new proposal here. P1620 is in
[`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md).

### New facts for the proposals that exist

- **P20 and P1184** (a secret type, one redaction): the value of a secret
  card is now held for the mask only for the bot of the card
  (`server/secret-vault.ts:109`, `:149`). `scrub` skips it for another bot
  (`:274-284`). A room or member memory layer of the bot counts as the
  bot (`:277`). The one redaction of P20 needs the bot that may use each
  value, and P1620 says which texts use that scope.

### Lines that moved

- `server/secret-vault.ts`: `:20` is `:22`, `:21` is `:23`, `:107` is
  `:109`, `:146-147` is `:148-149`, `:285-290` is `:290-295`.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23". Each line of the reference here is at `68e42e6e61`. This update
has no new proposal.

### New facts for the proposals that exist

- **P20 and P1184** (a secret type, one redaction): since v0.1.198 the
  saved Composio key can be a personal key (`uak_`) as well as a project
  key (`ak_`) (`server/config.ts:328`, `server/composio-project.ts:31-33`,
  `4dd22cbbb6`). The redaction list still has no shape for either
  (`shared/redact.ts:16-38`). P1639 of [`connected-apps.md`](connected-apps.md)
  proposes the two shapes. The one redaction of P20 is where they go.
- **P1185** (one table of secret fields): `composio.personal` (`orgId`,
  `orgName`, `projectId`) is a new field next to a secret, and it is not a
  secret (`server/config.ts:328`). The table of P1185 must say for each
  field of a secret section whether it is a secret.
- **P1549** (each name that a child gets is checked): the prefix `GROK_` of
  the box allow list (`server/bot-box/env.ts:50`) serves two engines again
  since v0.1.196 (`9364a21d41`): the SDK engine reads `GROK_BUILD_API_KEY`
  and the CLI engine that came back reads `GROK_HOME`
  (`server/drivers/acp/grok.ts:33-35`). `GROK_BUILD_API_KEY` is still on
  no strip list (`server/credential-env.ts:95-113` has no diff). The
  proposal holds.

### Lines that moved

From `26a102f16` to `68e42e6e61`, for the cites of the part "New proposals
from the update to `26a102f16` (v0.1.195)":

- `server/drivers/acp/core.ts`: `:342` is `:344`.
- `server/instance-fleets.ts`: `:42` is `:43`.
- No other cite of that part moves: `server/credential-env.ts`,
  `server/bot-box/env.ts`, `server/bot-box/broker-mcp.ts` and
  `server/routes/x-research.ts` have no diff in the range.

## Update to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`
(2026-12-07, the `main` of the reference after the tag v0.1.198, with no
tag). The main session gives the P-numbers. The agent numbered the new
proposal P1702. P1700 and P1701 are in
[`security-model.md`](security-model.md).

### New proposals

- **P1702 (when secret cards come into the plan). One check of the
  answering person runs before each verb of a card.**
  - Kind: better than the reference.
  - **Problem in the reference:** each verb of a secret card calls the
    checks of the thread and of the person by itself. Until `3da2f0278f`
    (2026-12-07) the verbs `provided`, `resume` and `dismiss` called
    neither. So on a Team Cloud a member who saw a shared conversation
    could dismiss the pending card of another person, or resume the bot
    of that person (`server/routes/secret-cards.ts:116-123`). The phone
    verb `provide` still checks the person only for a custom secret, and
    never checks the thread (`:102-105`). It is an admin route, and this
    batch did not check if a shared server can reach it. The release
    problem: "A secret or an access right in the wrong place",
    for example "account checks always follow the signed-in user, even
    when sharing changes mid-request" (v0.1.192).
  - What: the router of a card first finds the card and checks the
    thread and the answering person, one time. Only then does it choose
    the verb. A verb handler takes a value that only that check makes,
    for example `AnsweringPerson`, so the compiler refuses a verb with no
    check. A refusal is a typed value (`AGENTS.md`: typed refusals).
  - Test: each verb, for another member, for an admin who is not the
    person, and for a thread that the session cannot see, as
    `server/routes/secret-cards.test.ts:127-163` does for three verbs.
  - Options:
    - a. Follow the reference: each verb calls the checks.
    - b. This proposal: one check before the verb.

### New facts for the proposals that exist

- **P1236** (a log line about a bad setting value names the field, not
  the value): since `ae6bcd3537` (after v0.1.198) the start of the server
  drops one bad value of `config.json` at a time and keeps the rest. Its
  warning names only the path of each dropped value, "No message and no
  unknown key name: either can quote the file's text"
  (`server/stored-config.ts:94-103`, `:127`). That is option b of P1236.
  The older warning of two switches still shows up to 80 characters of
  the value (`server/config-switches.ts:35`). So the reference now has
  both rules.
- **P1271** (a save writes only the fields that the patch names): a save
  still merges the patch into the raw JSON of the file and refuses a file
  that is not JSON (`server/config.ts:846-849`,
  `server/config-backup.ts:43-58`). So a value that the new start-time
  recovery dropped stays on disk. The rule "no write after a failed read"
  holds.
- **P20 and P1184** (a secret type, one redaction): the personal key of
  "Sign in with Composio" leaves the server one time, in the answer of
  `GET /api/connectors/composio-sign-in`, and the window saves it
  (`server/composio-sign-in.ts:51`, `:73-75`;
  `server/routes/composio-users.ts:7`). On the packaged desktop, a local
  program can read that answer first (`server/request-auth.ts:702-729`,
  `:803-805`). Derived, not tested. With P20 the key would stay in the
  server, and the window would get only `configured`. The reference gives
  the key to the window one time.
- **P20, P1184 and P1236** (a secret type, one redaction, no value in a
  log): since `4632e41b01` (after v0.1.198) `SIGHUP` reloads `config.json`
  on a server that is not a Cloud and not a hosted workspace, and not on
  Windows (`server/config-reload.ts:190-203`, `server/index.ts:12182`).
  The reload logs one line with the names of the sections or a fixed
  reason (`server/config-reload.ts:167-179`). The comment of the reference
  says: "Never log raw schema/unreadable error text: validation errors
  (e.g. header placeholders) can reflect config values" (`:169`). That is
  the rule of P1236. But the route `POST /api/config/reload` still sends
  the schema message to the main process of the desktop app
  (`server/config-reload.ts:132`, `server/routes/config-reload.ts:27`).
  So the fact of the update to `b73c43d5e` ("never quotes the file") is
  true for broken JSON only. With P20 and P1236 our reload names the path
  of the bad field and the kind of the value, in the log and in the
  reply.
- **P21** (a change is an enum): a reload of `mcpServers` now revokes the
  broker tokens of each changed or removed URL server, as a save does
  (`server/config-reload.ts:153`, `server/bot-box/broker-mcp.ts:41-44`,
  `:47-49`). The compare leaves out `resultBudget` (`:34-38`). So the
  reference must keep a list of fields that do not change a grant. With
  the enum of P21 each changed field is named, and the rule "this field
  changes a grant" is a property of the field.

### Lines that moved

From `68e42e6e61` to `741b0e8684`:

- `server/config.ts`: from 33, +1. From 514, -1. From 671, 0. So `:328`
  (P1185, P20 batch 23) is `:329`. `:783-784` does not move.
- `server/request-auth.ts`: from 338, +5. From 414, +6. From 579, +9.
- `server/drivers/acp/core.ts`: edits in place. `:344` stays.
- `server/instance-fleets.ts`: from 44, +1. From 81, +2. `:43` stays.
  `:96-97` (P1271, P21 at `eb9059671`, there `:93-94`) is `:98-99`.
- `server/config-reload.ts`: from 3, +1. From 5, +2. From 136, +3. From
  150, +4. So the cites at `b73c43d5e` `:28-30`, `:87-98` and `:142`
  (P1236, P20, P1184) are `:30-32`, `:89-100` and `:145`.
- `server/bot-box/broker-mcp.ts`: the save hook of `:34-39` (P21) is now
  `:47-49`, and its compare is `:41-44` (`4632e41b01`).
- `server/drivers/openai-chat.ts`: from 133, +3. So `:253` is `:256`,
  `:968` is `:971`, `:980` is `:983` and `:982` is `:985`.
- `server/host/browser.ts`: from 181, +13. So `:562-564` of P20 (at
  `54a74441f`) is `:594-596`. The part "Lines that moved" of the update
  to `26a102f16` gives `:571-573`, but at `26a102f16` the function is at
  `:580-582`.
- `server/bot-box/box.ts`: from 184, +4. So `:382-383` (P19) is
  `:386-387`.
- `server/drivers/grok-build/driver.ts`: `:147` (P1549) is `:157`, and
  `:210` is `:238`. Both still delete the names by exact spelling.
- No other cite of the batch 23 part moves: `server/credential-env.ts`,
  `server/bot-box/env.ts`, `server/composio-project.ts`,
  `shared/redact.ts` and `server/routes/config.ts` have no diff in the
  range.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line of the reference here is at `551b3a887f`
(2026-12-08, the `main` of the reference after the tag v0.1.199 =
`e096d48b4c`). The main session gives the P-numbers. The agent numbered
the new proposal P1787.

### New proposals

- **P1787 (step 9, with P40 and P1549). A value from the person's own
  config reaches the command line of a child only when its key is on an
  allow list of keys that are not secret.** Every other value goes into
  the child's environment, or is left out.
  - Kind: better than the reference.
  - **Problem in the reference:** a background call of Codex copies the
    provider table of the person's `config.toml` into `-c` options of its
    command line. Only the bearer token and the string headers move into
    the environment. Every other key is copied as written
    (`server/drivers/codex-config-provider.ts:167-172`). Until
    `016ad5873d` (v0.1.199) an inline table was one value, so a token or
    a header written inline went into argv, where `ps` shows it. That
    path was in the releases v0.1.150 to v0.1.198. A key in
    `query_params` still goes into argv (a stub run at `551b3a887f`). In
    the same release, `bfefcb28e6` wrote the person's MCP keys into
    `engine-launches.json`, because a list of secret shapes did not know
    their names. `d29f7bbd14` fixed it one day later
    (`server/engine-prestart-saved.ts:27-30`). Both are deny lists. The
    release problem: "A secret or an access right in the wrong place",
    with credentials in "process arguments" (v0.1.19).
  - What: when we pass the person's own config of an engine to its CLI,
    a table in `bot-engine` lists the keys that may go on the command
    line (for example the address and the name of the model). A key that
    the table does not list goes into the environment of that child only
    (P40), or the call refuses it with a typed error. A test feeds a
    config with a secret in each key that is not listed, also in inline
    and nested tables, and checks that argv has no secret.
  - Options:
    - a. Follow the reference: move the known secret keys, copy the rest.
    - b. This proposal: copy only the listed keys. (Recommended.)
    - c. Do not copy the person's config. Ask the person to set the
      provider in our settings, where P20 keeps the key.
  - P562 of [`vault-bitwarden.md`](vault-bitwarden.md) already says that a
    secret of the Vault is a typed field outside argv. P1787 is the same
    rule for a value that we copy from a file of the person.

### New facts for the proposals that exist

- **P40** (a key only for the child of an engine): since `016ad5873d` a
  token or a header of the person's Codex provider goes into the child's
  environment also when it is written in an inline table
  (`server/drivers/codex-config-provider.ts:112-148`, `:164-181`; tests
  `server/drivers/codex-background-text.test.ts:168-193`). The variables
  are set only on the environment of that call
  (`server/drivers/codex.ts:1422`, `:1456`). That is the rule of P40.
- **P1549** (the child environment is built from an allow list): the
  Codex fix and the kept launches are two more cases where a list of the
  bad names or shapes missed a secret (research file, section "Changes
  up to `551b3a887f`", items 1 and 2). P1787 applies the allow list to
  argv too.
- **P20 and P1184** (a secret type that cannot leave, one redaction):
  `bfefcb28e6` wrote a launch of the bot's own MCP servers, with the keys
  from the Vault, to `engine-launches.json`. `d29f7bbd14` keeps no such
  launch and cleans an older file at load
  (`server/engine-prestart-saved.ts:27-30`, `:77-86`), and the file is
  out of the workspace backup (`server/workspace-backup.ts:50`). Each
  other launch is kept when no regular expression matches
  (`server/engine-prestart-saved.ts:21-23`, `:53`). With P20 a `Secret`
  has no `Serialize`, so a record that holds one cannot be written. The
  engines reader of batch 25 proposes a kept launch as a typed record
  with no secret field (VE-turn2, for
  [`engine-turn-lifecycle.md`](engine-turn-lifecycle.md)). This file
  does not repeat it.
- **P20** (the window gets only `configured`): `016ad5873d` makes
  `GET /api/mcp/servers` a route of the window only, because it "hands
  out" the keys in the URL or the arguments of an MCP server
  (`server/request-auth.ts:711-714`). So the reference has one more route
  that returns a stored secret. Another file owns that part of the
  commit.

### Lines that moved

From `741b0e8684` to `551b3a887f`:

- `server/request-auth.ts`: from 713, +2. So `:702-729` (P20 and P1184,
  batch 24) is `:702-731`, and `:803-805` is `:805-807`.
- `server/index.ts:12182` (P20, P1184 and P1236, batch 24) is `:12181`.
- `server/config-backup.ts`: from 146, +1. `:43-58` (P1271) stays.
- `server/drivers/openai-chat.ts`: no move before 565 or from 895. So
  `:248`, `:256`, `:971`, `:983` and `:985` stay.
- `server/config.ts`, `server/drivers/claude.ts` and
  `server/bot-box/env.ts` change only in place. Each cite of them stays.
- No other cite of the batch 24 part moves: `server/stored-config.ts`,
  `server/config-switches.ts`, `server/config-reload.ts`,
  `server/bot-box/broker-mcp.ts`, `server/bot-box/box.ts`,
  `server/host/browser.ts`, `server/instance-fleets.ts`,
  the driver of the SDK coding engine, `server/composio-sign-in.ts`,
  `server/routes/composio-users.ts` and `server/routes/secret-cards.ts`
  have no diff in the range.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". Each line of the reference here is at `3597bf62b6` (the
tag v0.1.201). The tag v0.1.200 = `a475ee0999` is in the range. The new
proposals are P1854 and P1855.

### New proposals

- **P1854 (step 6, with P20 and P1184). One mask pass over the original
  text, for all held values of all viewers, by ranges.**
  - Kind: better than the reference. The theme is "A secret or an access
    right in the wrong place".
  - **Problem in the reference:** `2493e50be8` masks the values of the
    card vault in one pass (`server/secret-vault.ts:277-291`). But the
    chain still runs each scrubber, and each viewer, on the text that the
    one before changed (`shared/redact.ts:151-157`). A short value in the
    Vault store and a long value on a card give `code ••••••456`. The same
    happens for one value of the bot and one of a bot that shares its
    browser. And one regular expression takes the leftmost match, so two
    values that overlap but start at different places leave the rest of
    the second readable (`••••••-longer-tail`). A copy of the code, run
    with Node, gave each of these results.
  - What: one function collects the held forms of every source and of
    every viewer of the text. It finds each place in the original text
    where a form occurs, as a range of bytes. It joins the ranges that
    overlap or touch, then writes one mask for each joined range. No
    source masks text on its own.
  - Test: the four cases above, each with the result `code ••••••` or
    `••••••`. A property test makes random values with shared parts and
    checks that no held value of 4 characters or more is in the output.
- **P1855 (step 6, with P1854). A one-time code is masked in the same pass.**
  - Kind: better than the reference. A judgment call.
  - **Problem in the reference:** the Vault store masks its one-time codes
    after its values, on the changed text (`server/vault-store.ts:694-701`).
    A value that covers the start of a code breaks the code. A copy of
    the logic, run with Node: a saved value `ab12`, a code `123456` and
    the text `ab123456` give `••••••3456`. The code pass then finds no
    code, and 4 of its 6 digits stay readable. With no saved value the
    same text gives `ab••••••`.
  - What: the codes are one more source of ranges for P1854. The rule "not
    inside a longer number" is checked on the original text.

### New facts for the proposals that exist

- **P1184** (the chat driver masks each known secret value): the reference
  now says in a comment why a mask must work on the original text
  (`server/secret-vault.ts:286-288`). Our redaction of step 6 takes that
  rule from the start, for all sources (P1854).
- **P20** (a secret type that cannot leave): the held forms of a value
  are derived values (encoded forms, `secretForms`,
  `server/vault-store.ts:623-631`). They are secrets too. In our type they
  stay inside the redaction and are never a `String` outside it.
- **P1549** (the child environment is built from an allow list; catch-up
  after batch 26): `c241ac559c` (v0.1.200) adds the Qoder key to the
  strip list by hand (`server/credential-env.ts:113`). It also adds a
  second list by hand, `BOX_ENV_OWN_ENGINE_ONLY`: a key in it goes only
  into the box of the engine whose driver names it in `credentialEnv`
  (`server/bot-box/env.ts:67`, `:75-76`, `:106-107`). That is the rule of
  P1549 for one name. `GROK_BUILD_API_KEY` is in neither list, and the
  prefix `GROK_` still admits it to every box (`server/bot-box/env.ts:50`,
  `server/credential-env.ts:92-114`). The proposal holds.
- **P1185** (one table of secret fields): the Qoder key is one more key
  that went into the lists by hand, now two lists for one key
  (`server/credential-env.ts:113`, `server/bot-box/env.ts:67`). In the
  table of P1185, "only the box of its own engine" is one more column of
  the row.
- **P1787** (only listed keys reach argv): no commit of the range changes
  `server/drivers/codex-config-provider.ts`. Each key other than the
  bearer and the string headers still goes to argv as written
  (`:167-172`). The problem of P1787 holds at `3597bf62b6`.

### Lines that moved

- `server/secret-vault.ts`: `scrub` was at `:274-284` and is now at
  `:277-291`.
- `server/vault-store.ts`, `shared/redact.ts`,
  `server/host/secret-cards.ts` and `server/drivers/openai-chat.ts` have
  no diff in the range.
- `server/request-auth.ts` changes in the range by three commits of other
  groups (sign-in for the browser extension, setup from a paired phone,
  Local VMs for members). It grows from 845 to 915 lines. The loopback
  rule of P20 (`:711-714` at `551b3a887f`) is now `:775-778`. The other
  cites of this file in `request-auth.ts` are not mapped.
- Catch-up after batch 26:
  - `server/drivers/codex-config-provider.ts`,
    `server/drivers/codex-background-text.ts` and its test, and
    `server/drivers/codex.ts` have no diff in the range. So `:167-172`,
    `:112-148`, `:164-181` (P1787, P40), `:1422`, `:1456` and the tests
    `:168-193` hold.
  - `server/credential-env.ts`: `:95-113` (P1549) is `:95-114`.
    `:69-75`, `:69-71` and `:8` hold.
  - `server/bot-box/env.ts`: `:48-51` and `:50` (P1549) hold. `:73` is
    `:78`.
  - `server/drivers/grok-build/driver.ts`: `:157` is `:159`, and `:238`
    is `:250`. Both still delete the names by exact spelling.
  - `server/workspace-backup.ts:50` holds.
