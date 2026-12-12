# Write-only secrets in the reference project

The feature row in [`../reference-features.md`](../reference-features.md): "Rule: secrets are
write-only; the UI sees only `configured`". Document of the reference:
`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md`. Part 11 of
[`../README.md`](../README.md).

Read on 2026-11-23 by five subagents, one for each group of files. The key
findings of each group were checked again against the code. All paths are in
the reference project unless a path starts with `crates/` or `docs/`. Nobody
opened its `enterprise/` directory. No real key is in this file.

The first reading is at commit `3aec210` (2026-11-23; batch 1 of
[`../progress.md`](../progress.md), which says that batches 1 and 2 read
`3aec210`). Updated on 2026-12-02 to commit `54a74441f` (2026-12-01, the tag
v0.1.190): the section "Changes up to `54a74441f` (v0.1.190)" lists the
changes. One reader for each group of commits read the diffs completely,
and `server/index.ts` in ranges. The commits from `3aec210` to `fa1a92378`
are not read yet. Updated on 2026-12-03 to commit `b73c43d5e` (2026-12-02,
the tag v0.1.192): the section "Changes up to `b73c43d5e` (v0.1.192)",
with lines at `b73c43d5e`. Updated on 2026-12-03 to commit `eb9059671`
(2026-12-03, the tag v0.1.193): the section "Changes up to `eb9059671`
(v0.1.193)", with lines at `eb9059671`. Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195: the section "Changes up to `26a102f16`
(v0.1.195)". Only the range `eb9059671..26a102f16` was read. The lines of
the section "Changes up to `eb9059671`" are now at `26a102f16`.
Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198: the
section "Changes up to `68e42e6e61` (v0.1.198)", with lines at
`68e42e6e61`. Only the commit `6a5d8a1370` (the mask for each bot), which
worktree `update-vault-198` owns, changes this feature. The range
`26a102f16..2bd09a761d` (v0.1.196 and v0.1.197) is not read for this file.
The cited files that change only in that range (for example the drivers,
`server/config.ts` and `server/request-auth.ts`) are not mapped again.
Updated on 2026-12-07 (batch 23) with the notes that batches 20, 21 and 22
left for this file: the section "Changes up to `68e42e6e61` (v0.1.198),
batch 23" at the end of this file. It also maps the lines of the section
"Changes up to `26a102f16`" to `68e42e6e61`.
Updated on 2026-12-07 (batch 24) to commit `741b0e8684` (the `main` of the
reference after v0.1.198, with no tag): the section "Changes up to
`741b0e8684` (after v0.1.198)" at the end of this file. It reads the
secret-card fix `3da2f0278f` and the backend of the Composio sign-in, and
maps the cited lines to `741b0e8684`.
Updated on 2026-12-09 (batch 25) to commit `551b3a887f` (the `main` of the
reference after the tag v0.1.199 = `e096d48b4c`): the section "Changes up
to `551b3a887f` (v0.1.199 and after)" at the end of this file. It reads
the Codex part of the security fix `016ad5873d`, applies the notes of the
first wave of batch 25 (the kept engine launches) and maps the cited lines
to `551b3a887f`.
Updated on 2026-12-11 (batch 26) to commit `3597bf62b6` (the tag
v0.1.201): the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" at the end of this file. It reads `2493e50be8`, the mask of
held secrets in one pass, and lists the cases that still leak. It applies
two notes of the other readers of batch 26: the phone key fields
(`372ee8c9fb`) and the login of the sign-in mail server (`06283592b4`).
The catch-up after batch 26 adds items 8 and 9 to that section, from the
notes of the engines and store worktrees: the Codex fix of v0.1.199 holds,
and a new engine key goes into two lists by hand.

## 1. In short

A person gives the server an API key for an AI provider or for another
service. The server keeps the key and uses it for turns. The server never
sends the key back to a client. In place of the key, a client gets a flag,
`configured: true` or `false`. This is what "write-only" means: a client can
write a secret, but it cannot read it.

The rule comes from the roadmap of the reference project
(`docs/superpowers/plans/2026-08-31-00-control-plane-roadmap.md:32-34`):

> Secrets are write-only. The UI only ever sees a `configured` boolean. No
> endpoint may return a key, token, or secret it stores.

`CONTRIBUTING.md:341-345` and `SECURITY.md:35-42` repeat it. `SECURITY.md`
calls each path that echoes a stored secret a vulnerability: an API response,
an event, a log line, or a command line that `ps` can show.

The code does not obey the rule exactly. An admin client also gets the last
four characters of each key that has 12 characters or more
(`server/key-hint.ts:4-15`). A comment in the route still says "booleans
only" (`server/routes/config.ts:135`). (Since v0.1.199 the reference also
says that `GET /api/mcp/servers` hands out the keys in the URL or the
arguments of an MCP server: section "Changes up to `551b3a887f`", item 3.)

Terms used in this file:

- **Config file:** `config.json` in the data folder. It holds the settings
  and, on a server without the desktop app, the keys in plain text.
- **Patch:** the body of `PUT /api/config`. It names only the fields that
  change.
- **Status:** the body that `GET /api/config` returns. It has flags in place
  of keys.
- **Desktop store:** `credentials.bin`, a file that the desktop app encrypts
  with the operating system. The packaged desktop app keeps most keys there.
- **Tombstone:** an empty string `""` that the server writes in place of a
  key in `config.json`, when the real key is in the desktop store.
- **Hot reload:** a changed key reaches the running server and its engines
  without a restart.
- **Admin scope and client scope:** the two levels of a client session. The
  owner and admins have the admin scope. A paired phone or a member has only
  the client scope.

## Changes up to `54a74441f` (v0.1.190)

This section reads the commits from `fa1a92378` to `54a74441f` (2026-12-01,
the tag v0.1.190). `fa1a92378` and the commits after it are first in the
tag v0.1.190, because v0.1.188 and v0.1.189 have no tag. Each line number in
this section is at `54a74441f`. The section gives the net change: a change
that a later commit of the range takes back is not in it.

**The gap before this range.** This file was read at `3aec210`, which is
older than the tag v0.1.187 (`238f2c67e`). The commits from `3aec210` to
`fa1a92378` are not read yet. They belong to the catch-up batch. So a line
that moved in this section can include a move from those commits. One
change of the gap is known: the schema now trims each saved key
(`secretText = z.string().trim().optional()`, `server/config.ts:44`;
commit `88a285945`, 2026-11-26). So sections 3.2 ("no format check") and
3.5 ("the route trims `box.token` and `tts.geminiKey` only") are not
exact at `fa1a92378`, for a reason outside this range.

1. **A Cartesia voice key, `tts.cartesiaKey`** (`2bfb07681`). One new
   write-only key, with the variable `OMB_CARTESIA_API_KEY`. It is added by
   hand to each list that names a key, ten places in eight files:
   - the table of the desktop store and its patch map
     (`electron/workspace-credentials.mjs:20`,
     `electron/credential-patch.mjs:22`);
   - the environment that `loadConfig` reads and `syncCredentialEnv`
     writes (`server/config.ts:710`, `:756`);
   - the strip list of a child, the strip list of a diagnostics report and
     the test of the bot box (`server/credential-env.ts:27`,
     `electron/diagnostics.mjs:28`, `server/bot-box/env.test.ts:17`);
   - the status `savedKeys.cartesiaTtsKey` (`server/key-hint.ts:22`);
   - the blank in `config.json` when the desktop store holds the key
     (`server/routes/config.ts:635`);
   - the row of the key in Settings (`src/components/keys/key-catalog.ts:162-166`).

   The server tests the key with Cartesia before the save
   (`server/tts/cartesia.ts:58-66`, `server/routes/config.ts:537-540`). The
   key goes only in an `authorization` header, and a redirect is an error
   (`server/tts/cartesia.ts:13-20`). An error of Cartesia is never shown:
   the server cancels the body and puts only the status in fixed words. The
   code comment says: "Remote errors can echo a credential or private
   transcript" (`:26-33`). The schema trims the key
   (`server/tts/config.ts:10`, `:16`). The `tts` schema moved to that file
   (`server/config.ts:333`, `:431`). Section 5 problem: "A secret or an
   access right in the wrong place". No fix and no new leak, but a key
   that one list misses goes to a child, a report or `config.json`.
2. **"Sign in with Boat" beside the Boat key** (`2576853d6`, `bb562342a`,
   with `46c66c6ca` and `5aa411fd4`).
   - `GET /api/config` gives for `box` the account, the key status and,
     where the sign-in is offered, `keySaved` and `signIn`
     (`server/index.ts:11554`, `server/boat-sign-in-host.ts:93`). `signIn`
     has the state, the account name or e-mail, the missing scopes, `used`,
     `pending` and the last outcome, "never a token"
     (`shared/boat-sign-in.ts:1-21`). A client session gets no `signIn`
     and no `last4` (`server/index.ts:11623`).
   - `PUT /api/config` refuses a `box.token` equal to the mark
     `boat-sign-in` with 400 `key_rejected` (`server/routes/config.ts:295`).
     The check of a change of account names the sign-in by that mark
     (`:298-300`). After a save with a new key, the key is preferred to the
     sign-in (`:670-675`). With `secretStorage=external` and a renewal due,
     the route answers 503 and renews outside the request (`:303-306`).
     `AppConfig.box.signIn` is "never saved" (`server/config.ts:427`,
     `:701`).
   - One function gives the bearer of each Boat call
     (`server/boat-call.ts:69-100`). With the sign-in it checks the scope
     first and does not send a call whose scope the person did not give
     (`:78-80`). A 401 gets one more try with a renewed token (`:92-97`).
   - The key row has two variable names (`src/components/keys/key-catalog.ts:170`).
     A sign-in alone is not a saved key, so the row shows no mask and no
     last four characters for it (`:173-174`). The sign-in block is above
     the key field, and a connection makes the chip "Connected"
     (`src/components/keys/KeyRow.tsx:172`, `:179`, `:443`).
   - The token file, its mode and its mask are in `security-model.md`
     (section "Changes up to `54a74441f`", item 1).
   - Section 5 problems: "A secret or an access right in the wrong place"
     (a new place that holds a token; a client gets only `keySaved`). "A
     file written over after a failed read": an unreadable token file reads
     as "no connection", and the next sign-in writes over it
     (`server/boat-sign-in-store.ts:88-100`, `server/boat-sign-in.ts:198-210`).
3. **A Live call with no key** (`33d0706c9`). The service "Codex (ChatGPT
   sign-in)" uses the sign-in of the Codex CLI. `liveCallKey` gives no key
   for it (`server/live-settings.ts:19`). Only this service may start a
   call with no key (`server/live-call-controller.ts:225`). The child loses
   the workspace credential variables and three key variables
   (`server/live-codex.ts:57-58`), and the CLI must report a ChatGPT
   account (`:179-180`). The server never reads the ChatGPT token.
   `live.provider` can now be `"codex"` (`server/live-settings.ts:100`). It
   is a name, not a secret. Section 5 problem: "A secret or an access right
   in the wrong place" is prevented (a key in the environment never pays
   for the call).
4. **Custom request headers of an OpenAI-compatible server** (`62f14341f`,
   `3192c1128`; `80d569e28` and `ce17166c5` also change the headers file).
   - An admin gets the name of each header, its flags and its value, but
     only the value of a header that is not sensitive
     (`server/drivers/openai-compat-headers.ts:220-240`). A header is
     sensitive when the person ticks "secret", or when its name or its
     value looks like a credential (`:91-93`). A client session gets only
     `{ configured: boolean }` (`server/index.ts:11624`). A member gets an
     instance list without the headers (`server/routes/instances.ts:78-85`,
     `:135`).
   - A secret header value shorter than 8 characters is refused at the save
     (`openai-compat-headers.ts:55`, `:171`). A header cannot replace
     `authorization` (`:68-85`).
   - A request with any custom header uses `redirect: "error"`
     (`server/drivers/openai-chat.ts:248`).
   - The text helper `generateText` masks the secret header values in its
     answer and in its error (`server/drivers/openai-chat.ts:933-949`;
     helpers `openai-compat-headers.ts:296-314`). It does not mask the API
     key.
   - A new address on another origin drops the saved key, as before, and
     now also each sensitive header (`server/openai-compat-endpoints.ts:83-93`,
     `openai-compat-headers.ts:316-325`). The route changes the address
     before the headers (`server/routes/instances.ts:544-566`).
   - Section 5 problem: "A secret or an access right in the wrong place".
     The headers are a new place for a secret. Three paths are guarded: a
     header secret in a helper answer or error, after a redirect, and to a
     new origin.
5. **A DevTools address in the config file only** (`c11c91bac`).
   `browserProfiles[].cdpUrl` "may contain a credential"
   (`server/browser/config.ts:34`). The status removes it and gives only
   `attachedChrome: true` (`server/host/browser.ts:562-564`,
   `server/index.ts:11606-11607`, `src/state/config-status.ts:267`). The
   config patch has no such field, so a client that sends one gets a
   refusal (test `server/config.test.ts:600-610`). The address goes to the
   browser tool in the variable `AGENT_BROWSER_CDP`, not as an argument
   (test `server/host/browser.test.ts:530-531`). It is a field with a
   credential that the API cannot write and never returns. It has no
   `configured` flag and no `last4`.
6. **A GLM key field in the model picker** (`1f9de187b`, `c871e6b2d`). It
   is a password field with `autoComplete="off"`, and it is cleared after
   the add (`src/components/OpenAiCompatServers.tsx:399-425`, `:420`). Only
   the owner or an admin sees it, not on a remote client, only in Advanced
   mode and only while no GLM server exists
   (`src/components/ModelPicker.tsx:508`). Section 5 problems: none.
7. **Enter during an input method** (`bc9f52b2f`). An Enter that confirms
   the text of an input method no longer saves a half-typed key
   (`src/components/keys/KeyRow.tsx:315-329`, used at `:346` and `:392`).
   Section 5 problems: none.
8. **A custom Claude endpoint** (`d5d7a454f`, `f8bc11d08`, `028b3bcab`). Its
   info adds `cacheKeepWarm`, which is not a secret. It still gives
   `tokenSaved: true` and never the token
   (`server/claude-endpoints.ts:86-100`, `:94`). A new address still needs
   the token again (`:179`). Section 5 problems: none.

Commits with no change to this feature: `2c4d7c9bf`, `977b5fd20` and
`f4e861e18` (Live settings that are not secrets), `7c2b58ca9` (a bot
chooses a Live service, not a key: `server/live-settings.ts:74`),
`0897f8978` (the config frame keeps `threadTitles`,
`src/lib/config-status-frame.ts:40`), `7344b99cd` (one more helper job, no
key field) and `19f7c6d43`.

**Lines that moved.** The old line is at `3aec210`. The new line is at
`54a74441f`, and the move can include the commits of the gap.

1. `server/key-hint.ts:17-31` (section 4.2, `savedKeys`) is now `:17-32`,
   with `cartesiaTtsKey`. `:33-37` (section 4.1, `withoutKeyHints`) is now
   `:34-38`. `:4-15`, `:6-11` and `:13-15` do not move.
2. `server/claude-endpoints.ts:67-80` (section 4.2) is now `:86-100`.
3. `server/credential-env.ts:57-60` (section 3.6) is now `:58-61`. The list
   `:5-43` (point 8 of section 8) is now `:5-44`, with `OMB_BOAT_SIGN_IN`
   and `OMB_CARTESIA_API_KEY`. The list `:5-43` has 43 quoted names at
   `3aec210`, but this file says 46. The two counts were not reconciled.
   At `54a74441f` the list `:5-44` has 45 quoted names.
4. `electron/main.mjs:1111-1137` (section 3.8, the environment of the
   server) is now `:1105-1131`. The block also adds `boatSignInEnv`
   (`:1122`). `:364` and `:385-398` (section 3.1) are now `:365` and
   `:386-399`. `:2717-2731` and `:2734-2742` (section 3.8) are now
   `:2710-2724` and `:2727-2735`.
5. `server/drivers/openai-chat.ts:293` (section 3.6, step 4) is now `:249`,
   and the custom headers come before `authorization`. `:986-991` and
   `:526` (point 9 of section 8) are now `:933-949` and `:467`.
6. `src/components/keys/KeyRow.tsx:16` (`MASK`, section 5.2) is now `:19`,
   and `:421` (Remove, point 10 of section 8) is now `:424`.
7. `server/config.ts:989`, `:990` and `:991` (sections 3.1 and 3.4) are
   now `:952`, `:953` and `:954`. `:654-678` (section 3.7 and point 7 of
   section 8) is now `:617-641`.
8. `server/routes/config.ts:135` ("booleans only", point 1 of section 8) is
   now `:143`.
9. `server/index.ts:11578-11663` (`configStatus`) is now `:11526-11611`,
   `:11666-11680` (`configForAccess`) is now `:11614-11628`, and `:11672`
   (`withoutKeyHints`, section 4.1) is now `:11620`.
10. `src/components/LiveKeyNeeded.tsx:23-42` (section 5.4): the general
    notice is now `:22-42`. The key form was not read again.
11. The catalog of keys has one more row (Cartesia) than at the first
    reading. It was not counted again at `54a74441f`.

**Not verified in this range.**

- The commits from `3aec210` to `fa1a92378` (the catch-up batch). The other
  cited lines of `server/config.ts`, `server/routes/config.ts`,
  `server/routes/instances.ts`, `server/index.ts` and `electron/main.mjs`
  were not mapped to `54a74441f`.
- Cited files that the range changes and that no reader read:
  `server/contracts.ts`, `server/drivers/claude.ts`,
  `server/drivers/codex.ts`, `server/drivers/openai-compat.ts`,
  `server/mcp-registry.ts`, `server/local-vm-settings.ts`,
  `server/request-auth.ts` (only its net diff, two client rules),
  `server/index.test.ts`, `server/remote-sessions.test.ts` (only the event
  socket test), `CONTRIBUTING.md`, `DESIGN.md`,
  `src/components/settings/pages/PlacePages.tsx`,
  `src/components/settings/settings-index.ts`, `src/state/store.tsx` and
  `src/locales/en.json`.
- Whether `server/redact.ts` masks a Cartesia key or a Boat token by its
  shape. The Boat tokens are masked by value (`server/boat-sign-in.ts:184-191`).
- The OAuth flow of `server/boat-sign-in.ts`, and the UI files
  `src/lib/boat-sign-in.ts` and `src/components/keys/BoatSignIn.tsx`.
- Whether `fetch` drops `authorization` on a redirect to another origin
  for a request with no custom header (`server/drivers/openai-chat.ts:248`
  leaves it to `fetch`).
- How the browser tool reads `AGENT_BROWSER_CDP`, and whether an address
  with a credential can reach a log.

## Changes up to `b73c43d5e` (v0.1.192)

This section reads the backend commits from `54a74441f` to `b73c43d5e`
(2026-12-02, the tag v0.1.192) that touch `config.json` and its secrets.
The clone has no tag v0.1.191. Each line number in this section is at
`b73c43d5e`.

1. **The reload of the settings file never quotes the file**
   (`cf7237a2c`, new). `POST /api/config/reload` is for the desktop app's
   main process only (`server/routes/config-reload.ts:14`, `:24`).
   - A success reply has section names only: `{ ok, applied, restart }`
     (`server/config-reload.ts:8-10`).
   - Broken JSON is reported by the reference's own scanner as a line, a
     column and a reason in fixed words. The comment gives the reason: "a
     JSON.parse message can carry a piece of it, and config.json holds
     keys" (`:28-30`, `:87-98`).
   - A schema error has the field path and the message of the schema
     (`:130`). The tests put a key in the file and check that the reply
     does not contain it (`server/config-reload.test.ts:46`, `:57`,
     `server/routes/config-reload.test.ts:55`,
     `server/config-reload.e2e.test.ts:46`). Whether any message of the
     schema can contain a value of the file is not verified.
   - The reload writes nothing and logs nothing itself
     (`server/config-reload.ts:1-2`). (Changed at `741b0e8684`, see the
     section "Changes up to `741b0e8684`", item 7: a reload by `SIGHUP`
     logs one line, with section names or a fixed reason only,
     `server/config-reload.ts:167-179`, `:197`, `4632e41b01`.)
   - A changed credential is held for a restart when it changes what an
     engine would launch (`:142`). Else it applies in memory at once.
     Which credential sections are of each kind is not verified.
2. **A log line can show a stored value** (`801c1ff7f`). When
   `teammateSkills` or `maxTurnToolCalls` in `config.json` has a bad
   value, the server logs one line with up to 80 characters of that value
   (`server/config-switches.ts:35`, `:41`, `:48`, `:52`). A key pasted
   into one of these fields by hand reaches the log. No release names
   this case.
3. **Lines that moved.** `server/index.ts` has 4 fewer lines from
   `54a74441f:1402` (`0e546223d`, another worktree).
   `server/drivers/openai-chat.ts` has one fewer line from
   `54a74441f:144` (`801c1ff7f`).

| Cite at `54a74441f` | Line at `b73c43d5e` |
|---|---|
| `server/index.ts:11554`, `:11606-11607`, `:11620`, `:11623`, `:11624` | `:11550`, `:11602-11603`, `:11616`, `:11619`, `:11620` |
| `server/index.ts:11578-11663`, `:11526-11611`, `:11614-11628` | `:11574-11659`, `:11522-11607`, `:11610-11624` |
| `server/drivers/openai-chat.ts:248`, `:249` | `:247`, `:248` |
| `server/drivers/openai-chat.ts:467`, `:526` | `:466`, `:525` |
| `server/drivers/openai-chat.ts:933-949`, `:986-991` | `:932-948`, `:985-990` |

## Changes up to `eb9059671` (v0.1.193)

This section reads the backend commits from `b73c43d5e` to `eb9059671`
(2026-12-03, the tag v0.1.193) that change a file that this file cites.
Each line number in this section is at `eb9059671` (moved to `26a102f16` in batch 20). The commits are
`c08ab31bbb` (train Y1), `3ef5c5b61e` (the bots' sandbox on a server of
your own), and for one file each `9244311672`, `96309a78a4`, `63ef2d9997`
and `81bd2fee98`. `178c9c6475` (the version number) and `62f65afba0` (the
key order of a new thread) change nothing here.

1. **A held secret of a card stays masked when many are live**
   (`c08ab31bbb`). Section 3.9 gives the secret cards. Each value that a
   card saves is held for redaction for 24 hours
   (`server/secret-vault.ts:21`, `:107`, `:146-147`). This is also true
   for a reference that lives only one hour (`:20`, `:106`).
   - Before: when the list had more than 200 entries (`HELD_LIMIT`,
     `:25`), `hold` removed the oldest entry, live or not. The commit text
     says that "the earliest stopped being masked in transcripts, events
     and logs".
   - Now: `hold` removes only the expired entries (`:285-290`). A test
     saves 201 live values and checks that the first one is still masked
     (`server/secret-vault.test.ts`, the last `describe`).
   - The commit text says that "the cap is left to sweep()". `sweep` also
     removes only the expired entries (`:267`). So while all entries are
     live, nothing limits the length of the list. Each entry expires after
     24 hours.
   - Section 5 problem: "A secret or an access right in the wrong place".
     This commit fixes one case of it. The release note of v0.1.193 was
     not read.
2. **The built-in ChatGPT plan entry lost its sign-in mode at a save**
   (`9244311672`, `96309a78a4`, `63ef2d9997`). Only
   `server/instance-fleets.ts` of these commits was read. The file now
   has 107 lines (87 at the first reading).
   - The comment says: "A saved `chatgpt` entry that a settings save wrote
     without the plan sign-in mode, so it has been running on the first
     Codex account's own login" (`server/instance-fleets.ts:93-94`).
     `chatgptPlanLostSignIn` finds such an entry: no `authMode`, no
     `managed`, no `endpoint` and no `CODEX_HOME` (`:95-98`).
   - `withChatGptPlanDefaults` puts the built-in sign-in mode back for
     such an entry, and keeps an entry that is the person's own setup as
     it is (`:101-108`).
   - The commit text of `9244311672` says: "Saving any provider setting
     wrote the built-in ChatGPT plan entry without its sign-in mode, so it
     ran as a second copy of the first Codex account (same login, home and
     usage, shown under two names)." It also says that the save now keeps
     the mode, and that bots on the stripped entry move one time to the
     first Codex account. The one-time move is in
     `server/chatgpt-plan-migration.ts`, which was not read.
   - The save path, read as a check at `eb9059671`:
     `persistableInstanceConfigs` "Materialize[s] defaults" into the saved
     entries (`server/config.ts:991-993`). Each entry gets its `config`
     only from what the person saved (`:999-1001`). So a built-in entry
     that the person never saved was written with no `config`, and lost
     the default `authMode` of `DEFAULT_FLEET.chatgpt`
     (`server/instance-fleets.ts:37`). Now the save takes that default for
     the `chatgpt` entry. The comment says: "saved without it, it ran on
     the first Codex login" (`server/config.ts:998-999`). Which commit
     added `:998-999` was not checked.
   - Section 5 problem: "A secret or an access right in the wrong place".
     It repeats v0.1.181: "each bot reaches only its own AI account's
     sign-in, not other engines' or accounts' logins". Here a bot used the
     login of another account. The cause is a save that writes a copy of a
     built-in entry and leaves out a part of its default.
3. **The bots' sandbox on a server of your own** (`3ef5c5b61e`). The
   reference itself says what a bot can read when the sandbox is off: "bots
   run beside the server, as its own user, able to read its settings and
   keys" (`shared/bot-sandbox.ts:5-6`). The server logs the same words at
   start (`server/bot-box/box.ts:382-383`). On such a server
   `config.json` holds the keys in plain text (section 3.1).
   - `GET /api/config` has a new field `botSandbox` with the state, the
     reason and the names of failed checks
     (`server/index.ts:11531`, `shared/bot-sandbox.ts:18-28`, `:43-45`).
     It holds no secret. `configForAccess` does not remove it for a
     client session (`server/index.ts:11604-11618`).
   - The details are in [`bot-box.md`](bot-box.md).
4. **A new setting that is not a secret** (`c08ab31bbb`).
   `features.continueAfterLimit` is a flag (`server/config.ts:214`), and
   the status gives it (`server/index.ts:11580`).

Lines that moved. A cite at `3aec210` that no earlier update mapped stays
as it is, because the gap before `fa1a92378` is not read.

| Cite | Line at `eb9059671` |
|---|---|
| `server/index.ts:11550`, `:11602-11603`, `:11616`, `:11619`, `:11620` (at `b73c43d5e`) | `:11549`, `:11601-11602`, `:11615`, `:11618`, `:11619` |
| `server/index.ts:11522-11607`, `:11610-11624`, `:11574-11659` (at `b73c43d5e`) | `:11521-11606`, `:11609-11623`, `:11573-11658` |
| `server/routes/instances.ts:78-85`, `:135`, `:544-566` (at `54a74441f`) | `:81-88`, `:138`, `:549-571` |
| `server/routes/internal-mcp.ts:167` (the refusal of a `vault:` value, at `3aec210`) | `:168`, found by its text at `eb9059671` |
| `server/secret-vault.ts:20`, `:94-109` | same lines. Only `hold` changed |
| `server/config.ts:45`, `:429`, `:620-644`, `:672-675`, `:704`, `:713`, `:756`, `:952-954` | same lines. No line up to `:995` moved |

Not verified in this range:

- Files that this file cites and that commits of other worktrees change.
  Their diffs were not read: `server/credential-env.ts` (`52e796a492`),
  `server/routes/config.ts` (`1df9e98efe`, `c2bd439cac`, `564862dfad`)
  and `server/config.ts` after line 995 (`9244311672`, `63ef2d9997`). The
  cited lines of `server/routes/config.ts` and `server/credential-env.ts`
  were not mapped to `eb9059671`.
- The one-time move of bots (`server/chatgpt-plan-migration.ts`), and
  the rest of the changes of `9244311672` and `63ef2d9997` to
  `server/config.ts`. Only `server/config.ts:991-1004` was read.
- Whether the release note of v0.1.193 names items 1 and 2.

## Changes up to `26a102f16` (v0.1.195)

This update reads the commits from `eb9059671` (the tag v0.1.193) to
`26a102f16` (the tag v0.1.195) that change how a secret reaches a child
process, or how long a removed secret still works. Each line number here is
at `26a102f16`. The release note of v0.1.194 says: "on Windows, a provider
key written in lower case (such as `openai_api_key`) is kept away from
engine tools like its upper-case spelling; on Cloud homes, a bot's old
access to an MCP server stops as soon as you change or remove it; and
research stops right away if it's turned off or its key changes
mid-request." It also says: "MiniMax has its own key row in Settings → AI
→ Providers."

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The strip of each engine child, probe and setup deletes a provider key in every letter case | `29c1044b86` | v0.1.194 | `server/credential-env.ts:59-75`; `server/cli-probe.ts:73`; `server/cli-setup.ts:45`; `server/drivers/acp/core.ts:342`; `server/drivers/claude.ts:130`; `server/drivers/codex.ts:228`; `server/drivers/muse-code.ts:281`; `server/drivers/pi.ts:293`; `server/mcp-probe.ts:65` | 3.6 |
| A removed or changed MCP server stops working through the broker | `511f982d56`, `d45191b754` | v0.1.194 | `server/bot-box/broker-mcp.ts:26-39`, `:90-97` | 3.5 |
| A removed or changed research key stops at the next request of a call | `8a134cf650` | v0.1.194 | `server/routes/x-research.ts:124`, `:138-148`; `server/research.ts:216-217` | 3.5, 3.6 |
| `OMB_MINIMAX_API_KEY` is a workspace credential | `03369a9ec0` | v0.1.194 | `server/credential-env.ts:8`; `server/config.ts:683` | 3.2, 4.4 |
| The guard that keeps a key out of a model field compares more keys | `a4f3367465` | v0.1.194 | `server/image-generation-config.ts:49-56`, `:83-89`; `server/config.ts:718` | 3.4 |

### One strip for every letter case

Section 3.6, item 6, says that each child process loses the workspace
variables first. At `eb9059671` the workspace strip and
`stripProviderCredentialEnv` already compared names without case. But eight
callers deleted the provider keys by exact name, for example
`for (const key of PROVIDER_CREDENTIAL_ENV) delete env[key]`.

Now one helper does it (`server/credential-env.ts:69-75`):

1. It puts each secret name in upper case.
2. It deletes each variable whose name in upper case is a secret name.
3. A name in the `keep` set passes, but only in its exact spelling (`:75`).

The comment gives the reason: "a copied Windows environment keeps a
variable's own casing (`openai_api_key`), which an exact-name delete misses
and the child still reads" (`:69-71`). The ACP driver keeps only the names
of its own `credentialEnv` (`server/drivers/acp/core.ts:342`). The test is
`server/credential-env.test.ts:5-15`.

Exact-name deletes stay at the tag:

- The Claude account keys (`CLAUDE_CODE_OAUTH_*`, `*_FILE_DESCRIPTOR`)
  (`server/drivers/claude.ts:115-119`, `:124`).
- `OPENMAUSBOT_CHATGPT_TOKEN`, `OPENMAUSBOT_CODEX_API_KEY` and the plan
  bridge names (`server/drivers/codex.ts:230-232`,
  `server/drivers/codex-plan-token.ts:7`).
- The key names of the SDK coding engine (`server/drivers/grok-build/driver.ts:147`,
  `:210`).

`GROK_BUILD_API_KEY` is on no strip list. The provider list has
`CURSOR_API_KEY` and `CURSOR_AUTH_TOKEN` only
(`server/credential-env.ts:95-113`). The SDK coding engine reads
`GROK_BUILD_API_KEY` (`server/drivers/grok-build/credentials.ts:9`). So a
`GROK_BUILD_API_KEY` set on the server reaches the other engine children,
the probes and the MCP servers. The bot box does not stop it either: its
allow list passes each name that starts with `GROK_`
(`server/bot-box/env.ts:48-51`, `:73`), and `BOX_ENV_NEVER` does not name
it (`:58-63`). (Still true at `3597bf62b6`. A new list of the box keeps
the key of one engine out of the other boxes, but it names only the Qoder
key. See the section "Changes up to `3597bf62b6`", item 9.)

### A removed key stops sooner

Section 3.5 says what a save does to a key. Two paths now act on the
change while work runs:

- **MCP servers behind the broker.** A save that changes or removes a
  server in `mcpServers` revokes each broker token that carried its
  headers (`server/bot-box/broker-mcp.ts:34-39`). A token that a
  conversation stops using is revoked too (`:26-32`). Details are in
  [`bot-box.md`](bot-box.md), section "Changes up to `26a102f16`". The
  own MCP keys of a member on a Team Cloud are not in the config, so a
  change of them revokes nothing at once. (Changed at `741b0e8684`, see
  the section "Changes up to `741b0e8684`", item 7: a reload of
  `config.json` now revokes as a save does, and a change of `resultBudget`
  alone revokes nothing. The compare is now
  `server/bot-box/broker-mcp.ts:34-44`, `4632e41b01`.)
- **Research.** Each request of a research call checks that the key is the
  key of the start (`sameCredential`, `server/routes/x-research.ts:124`,
  `:138-143`). A new key or no key stops the call with 403 and "The
  research key changed while this request ran, so it stopped before using
  the old one. Try again." (`server/x-research.ts:52`). Details are in
  [`guarded-requests.md`](guarded-requests.md).

### Other changes

- MiniMax has its own key: `OMB_MINIMAX_API_KEY` is a workspace credential
  (`server/credential-env.ts:8`), set from the `minimax` section
  (`server/config.ts:683`, `:740`). The engine fleet gets a `minimax`
  instance (`server/instance-fleets.ts:42`, `:78`).
- The guard that refuses a saved key in a model field of the image
  settings now compares the speech Gemini key and the keys of the `openai`
  and `modelgo` connections too (`server/image-generation-config.ts:49-56`).
  `imageGenWithEnv` lays the three image key variables over the saved
  settings (`:83-89`, called at `server/config.ts:718`).
- The SDK coding engine keeps its key in a private folder of the data
  folder, never in the HOME of the engine
  (`server/drivers/grok-build/credentials.ts:1-3`).

### Problems of `changelog.md` section 5

- "A secret or an access right in the wrong place": three fixes in
  v0.1.194 (the letter case, the old MCP tokens, the research key). New in
  the range: `GROK_BUILD_API_KEY` is on no strip list.
- No commit of the range reverses a change of section 6 for secrets.

### Lines that moved

From `eb9059671` to `26a102f16`, for the cites of this file outside the
section "Changes up to `eb9059671`". The map starts from the line at
`eb9059671`. A cite written at an older commit can already point elsewhere
at `eb9059671`.

- `server/config.test.ts`: `:927-1509` is `:927-1526`, `:1615` is `:1632`, `:2147-2175` is `:2164-2192`, `:2225-2232` is `:2242-2249`, `:2278` is `:2295`.
- `server/config.ts`: `:40` is `:41`, `:44` is `:45`, `:333` is `:334`, `:413-414` is `:415-416`, `:427` is `:429`, `:654-673` is `:657-676`, `:654-678` is `:657-681`, `:675-678` is `:678-681`, `:710` is `:713`.
- `server/credential-env.ts`: `:5-43` is `:5-44`, `:27` is `:28`, `:57-60` is `:59-62`.
- `server/drivers/agents-catalog.ts`: `:451-453` is `:454-456`.
- `server/drivers/openai-chat.ts`: `:84-87` is `:87-90`, `:248` is `:253`, `:293` is `:298`, `:467` is `:473`, `:517` is `:523`, `:526` is `:532`, `:933-949` is `:969-985`, `:986-991` is `:1022-1027`.
- `server/harness/registry.ts`: `:178` is `:185`, `:198-204` is `:205-211`, `:207-219` is `:214-226`.
- `server/host/browser.ts`: `:562-564` is `:571-573`.
- `server/index.test.ts`: `:8331` is `:8333`, `:9186` is `:9188`.
- `server/index.ts`: `:744` is `:745`, `:1225-1230` is `:1226-1231`, `:4677` is `:4675`, `:4679` is `:4677`, `:7495-7497` is `:7488-7490`, `:11522-11607` is `:11517-11602`, `:11550` is `:11545`, `:11554` is `:11549`, `:11578-11663` is `:11573-11658`, `:11602-11605` is `:11597-11600`, `:11606-11607` is `:11601-11602`, `:11608` is `:11603`, `:11623` is `:11618`, `:11624` is `:11619`, `:11666-11680` is `:11661-11675`, `:11672` is `:11667`, `:11830-11896` is `:11828-11894`, `:11839` is `:11837`, `:11842` is `:11840`, `:11855-11895` is `:11853-11893`, `:12249` is `:12247`.
- `server/live-call-controller.ts`: `:225` is `:229`.
- `server/live-codex.ts`: `:57-58` is `:61-62`.
- `server/live-settings.ts`: `:19` is `:20`, `:74` is `:77`, `:100` is `:104`.
- `server/managed-desktop-cleanup.test.ts`: `:350-378` is `:358-390`, `:350` is `:358`.
- `server/request-auth.ts`: `:509-516` is `:532-539`.
- `server/routes/config.ts`: `:135` is `:137`, `:207` is `:210`, `:263` is `:266`, `:295` is `:298`, `:395-503` is `:398-506`, `:402` is `:405`, `:526-530` is `:529-533`, `:537-540` is `:540-543`, `:562` is `:565`, `:564-604` is `:567-607`, `:609` is `:612`, `:611` is `:614`, `:627-628` is `:630-631`, `:635` is `:638`, `:666` is `:670`, `:667-668` is `:671-672`, `:690-691` is `:694-695`, `:704` is `:708`.
- `server/routes/instances.ts`: `:78-85` is `:88-96`, `:469-594` is `:512-637`, `:544-566` is `:587-609`.
- Not mapped: `server/mcp-registry.ts:126-127` (the count of servers for
  each bot is removed, `b13a408317`), `server/config.ts:716-754` (the
  image key variables now go through `server/config.ts:718` and
  `server/image-generation-config.ts:83-89`), `server/drivers/claude.ts:764-765`
  (the driver is rewritten for the Agent SDK).

### From other groups of this update

- `server/config.ts:783-784` re-exports `stripCredentialEnv` from the
  credential module (`29c1044b86`).

## Changes up to `68e42e6e61` (v0.1.198)

This section reads the commit `6a5d8a1370` ("Vault: mask a login only in
the text of the bots allowed to use it") of the range from `2bd09a761d`
(the tag v0.1.197) to `68e42e6e61` (2026-12-06, the tag v0.1.198). Each
line number in this section is at `68e42e6e61`. The lead checked the key
lines again in the code. The other commit of this worktree, `ac9d63cf90`,
does not change the write-only secrets.

| Change | File and line | Sections it changes |
|---|---|---|
| The value of a secret card is masked only in the text of the bot of the card | `server/secret-vault.ts:87`, `:109`, `:149`, `:272-284` | 3.9, "Changes up to `eb9059671`" item 1 |
| A saved secret of the Vault with a list of bots is masked only in the text of those bots | `server/vault-store.ts:600`, `:639` | 3.9 |

1. **A card value has bots** (`6a5d8a1370`). Each held value of the card
   vault now has `bots` (`server/secret-vault.ts:87`). A reference and a
   file are held only for `[owner.botId]` (`:109`, `:149`). The holds stay
   24 hours (`SECRET_FILE_TTL_MS`, `:23`), and a reference lives one hour
   (`:22`).
   - `scrub(text, botId?)` skips a value when the viewer may not use it
     (`:274-284`). The viewer is `baseBotId(botId)` (`:277`), so a room or
     member memory layer of the bot masks it too. With no bot id, every
     live value is masked. (Changed by v0.1.200: the scrub is now at
     `:277-291` and masks all forms in one pass over the original text.
     Before, a held value that was the start of another left the tail of
     the longer one readable. See the section "Changes up to `3597bf62b6`
     (v0.1.200 and v0.1.201)", items 1 to 3.)
   - `owner.botId` is the id of a real bot. `handOver` builds the owner
     from the bot id of the route (`server/host/secret-cards.ts:229-235`).
     `secretMessage` checks that id with `connectorThread` (`:391-396`).
   - The card vault registers its scrubber with the bot id
     (`server/host/secret-cards.ts:175`).
   - The comment of the file changed from "masks it in transcripts,
     events and logs" to "masks it in that bot's transcripts and events"
     (`server/secret-vault.ts:6`).
   - The test: masked for `atlas`, `atlas--room-r1`, `atlas--member-p1`
     and with no id. Not masked for `other` and `other--room-r1`
     (`server/secret-vault.test.ts:88-101`).
   - The rule of v0.1.193 does not change: a full list drops only the
     expired values (`server/secret-vault.ts:290-295`).
2. **A saved secret of the Vault** (`6a5d8a1370`). A saved secret has
   `bots` (`server/vault-store.ts:63`, `:125`). It is masked only for those
   bots (`:600`, `:639`). The provider credentials stay masked for every
   bot (`:595-599`).
3. **What a bot that is not the bot of the card sees.** It sees the value
   as written, when the value comes into its text by another path. The
   reader did not find such a path in the code. One case is open: a card
   value that goes into an MCP server that a second bot also uses. See
   "Not verified".
4. **Problems of section 5 of `changelog.md`.** The theme "A secret or an
   access right in the wrong place". The card value is still never logged
   by the card code (`server/secret-vault.ts:5-6`). But a text of another
   bot that holds the value is now kept as written on disk and in the
   logs. `file-modes-atomic-writes-redaction.md`, section "Changes up to
   `68e42e6e61` (v0.1.198)", has the list of these places.
5. **Claims of this file that change.**
   - "Changes up to `eb9059671`" item 1: "Each value that a card saves is
     held for redaction for 24 hours (`server/secret-vault.ts:21`, `:107`,
     `:146-147`)". It is still 24 hours, but only for the bot of the card,
     at `:23`, `:109`, `:148-149`. The eviction at `:285-290` is now at
     `:290-295`.
   - Section 3.9: the reference `secret-ref:<hex>` lives one hour
     (`server/secret-vault.ts:20`). This is now `:22`.
6. **Lines that moved** from `26a102f16` to `68e42e6e61`:
   `server/secret-vault.ts` from line 12, +2, from 271, +4, from 273, +5.
   `server/vault-store.ts` from 14, +1, from 590, +3, from 600, +8, from
   604, +9, from 676, +23. The lines of `server/host/secret-cards.ts`,
   `server/redact.ts` and `server/live-call-controller.ts` do not move.
   `server/host/browser.ts` from 45, +1, from 717, +2. `server/index.ts`
   from 717, +1, from 868, -1, from 921 to 2671, -2, from 7489, -1, from
   7502, -2, from 7669, -1.
7. **Files read for this update.** In ranges: `server/secret-vault.ts`
   (1-60, 95-112, 260-304 of 304), `server/vault-store.ts` (60-160,
   585-704 of 704), `server/host/secret-cards.ts` (175, 229-235, 391-396).
   The diff of `6a5d8a1370` for these files was read completely.
8. **Not verified.**
   - Whether a card value that goes into a shared MCP server can come back
     in the tool output of a second bot. Since v0.1.198 it is not masked
     there (`server/secret-vault.ts:109`, `:280`).
   - Whether another bot that shares the project folder can read a file
     of the card. The comment says that the folder is in "that bot's own
     workspace" (`server/secret-vault.ts:3-4`).
   - Each route that calls `handOver` was not read.

## 2. Files read completely

88 files, by group. The numbers are line counts.

- **Storage:** `server/config.ts` (1228), `server/config.test.ts` (2500),
  `server/config-backup.ts` (195), `server/config-backup.test.ts` (203),
  `server/config-cli.ts` (117), `server/credential-env.ts` (106),
  `server/instance-fleets.ts` (87; 107 at `eb9059671`, read again in
  full for v0.1.193), `server/atomic.ts` (142),
  `server/sign-in-env.ts` (38), `server/settled-file.ts` (31),
  `server/anthropic-key-env.ts` (8), `server/image-generation-config.ts` (74),
  `server/live-config.ts` (120), `server/decider/config.ts` (93),
  `server/unreadable-aside.ts` (22), `server/data-dir.ts` (56),
  `server/mcp-registry.ts` (551), `server/vps-config.ts` (43),
  `server/local-vm-settings.ts` (66), `server/schema.ts` (17),
  `server/legacy-feature-flags.ts` (27), `server/postiz/connection.ts` (80),
  `server/tts/hearing-config.ts` (8), `server/browser/config.ts` (60).
- **HTTP API:** `server/routes/config.ts` (718),
  `server/routes/config-engine-effect.ts` (30) and its test (138),
  `server/routes/config-browser-proxy.test.ts` (25),
  `server/routes/instances.ts` (597; 651 at `eb9059671`) and its test
  (360),
  `server/request-auth.ts` (737), `server/key-hint.ts` (37) and its test (35),
  `server/live-settings.ts` (91), `server/composio-share.ts` (121),
  `server/decider/config-errors.ts` (13),
  `server/openai-compat-endpoints.ts` (114), `server/claude-endpoints.ts`
  (174), `server/codex-endpoints.ts` (77),
  `server/live-config-auth.e2e.test.ts` (73),
  `server/session-credentials.e2e.test.ts` (202),
  `server/mistral-key-flow.test.ts` (98).
- **Key use and hot reload:** `server/harness/registry.ts` (595),
  `server/harness/http.ts` (81), `server/contracts.ts` (663),
  `server/drivers/openai-chat.ts` (999), `server/drivers/openai-compat.ts`
  (457), `server/engine-entry.ts` (15) and its test (35),
  `server/key-rejections.ts` (47) and its test (44),
  `server/provider-key-flow.test.ts` (191),
  `server/key-rejected.e2e.test.ts` (105).
- **Desktop store:** `electron/credential-patch.mjs` (48) and its test (37),
  `electron/secure-credentials.mjs` (93) and its test (195),
  `electron/secure-credential-state.mjs` (78), its `.d.mts` (17) and its test
  (109), `electron/workspace-credentials.mjs` (82) and its test (258),
  `electron/workspace-credentials-save.node-test.mjs` (34),
  `server/vault/mcp-keys.ts` (146), `SECURITY.md` (54),
  `apps/docs/content/docs/security/permissions-and-secrets.mdx` (311).
- **UI:** `src/components/keys/` (all 13 files: `key-catalog.ts` 293 and its
  test 163, `key-focus.ts` 42, `KeyPanels.tsx` 340, `KeyRow.tsx` 503 and its
  three tests 171, 54 and 176, `key-save.ts` 68 and its test 49,
  `KeysLink.tsx` 15, `KeysPage.tsx` 236 and its test 589),
  `src/components/LiveKeyNeeded.tsx` (51), `src/components/LiveKeySetup.tsx`
  (90), `src/components/NoEngines.tsx` (113),
  `src/components/OpenAiCompatServers.tsx` (405),
  `src/components/EngineAccounts.tsx` (360),
  `src/components/settings/settings-index.ts` (317),
  `src/state/config-status.ts` (254), `src/lib/config-status-frame.ts` (61),
  `docs/cli-onboarding.md` (86).

Read in ranges only: `server/index.ts` (15,276 lines: `configStatus` and
`configForAccess` at 11578-11680, `reloadProviders` at 11790-11904, the
broadcast at 4660-4719, and the wiring lines), `electron/main.mjs` (3,124
lines: 262-293, 355-464, 494-536, 872-889, 1085-1194, 2690-2751, 2838-2882),
`server/drivers/claude.ts` and `server/drivers/codex.ts` (the parts that
build a child environment), `src/components/EngineSetup.tsx` (420-634),
`src/state/store.tsx`, `DESIGN.md` (306-395) and `src/locales/en.json` (the
strings that the key UI uses).

For the update to `eb9059671` (v0.1.193): the diffs of the commits of
that section were read completely, and `server/instance-fleets.ts` (107)
again in full. These files were read in ranges at `eb9059671`:
`server/secret-vault.ts` (299 lines: 1-40, 80-150, 228-299),
`server/index.ts` (11521-11623), `server/routes/instances.ts` (80-92,
136-142, 472-476, 546-602), `server/routes/internal-mcp.ts` (165-168),
`server/bot-box/box.ts` (233, 380-381, 446-454),
`shared/bot-sandbox.ts` (all 45 lines, a new file in the diff) and `server/config.ts` (991-1004, and the
lines in the table of that section).

## 3. How it works

### 3.1 Where a key is stored

There are three places. Which one holds a key depends on how the server runs.

| How the server runs | Where a key is | Protection |
|---|---|---|
| A server without the desktop app, or a build that is not packaged | `config.json`, plain text | Mode `0600`, written atomically (`server/config.ts:991`, `server/atomic.ts:58-67`). The mode has no effect on Windows (`server/atomic.ts:99`). The folder gets no mode (`server/config.ts:989`). |
| The packaged desktop app | `credentials.bin` in the Electron user-data folder, encrypted with `safeStorage` (`electron/main.mjs:364`, `:385-398`) | The operating system: Keychain, DPAPI, or the Linux secret store. On Linux with no secret store, Electron uses a fixed key (`docs/cli-onboarding.md:82`). |
| A key that a bot asked for on a secret card, for an MCP server | The Vault (`logins.json.enc`), and `config.json` holds only a pointer `vault:<id>` | A key file beside the encrypted file (`server/vault-store.ts:18-19`). See section 3.9. |

Some keys stay in plain text in `config.json` also on the desktop:
OpenCode provider keys, the `environment` and `key` values of one engine
instance, MCP environment and header values, and `mcp-oauth.json`
(`SECURITY.md:37-40`, `docs/cli-onboarding.md:82`). The code and the
documents give no reason.

`config.json` also has up to 10 dated backups, `config.json.bak.<time>`
(`server/config-backup.ts:16`, `:88-111`). Each backup is the full old text,
with each key (`server/config-backup.ts:3`). Thus a removed or replaced key
stays on disk until 10 more saves delete its backups.

### 3.2 The fields that hold a secret

All provider keys are `z.string().optional()`, with no length limit and no
format check (`server/config.ts:40`, `:304-355`). The list:

- One `key` field for each provider section: `xai`, `anthropic`, `mistral`,
  `cerebras`, `groq`, `greenference`, `modelgo`, `meta`, `deepseek`,
  `openai`, `openrouter`, `openaiCompat`, `treg`, `postiz`.
- `composio.apiKey`, `box.token`, `opencodeGo.apiKey`.
- `opencodeGo.providerKeys`: a map from a name such as `VENICE_API_KEY` to a
  value. Limits are in functions, not in the schema: a name pattern, a value
  of 1 to 4,096 printable characters, at most 20 entries
  (`server/config.ts:821-834`).
- `tts.key`, `tts.fishKey`, `tts.geminiKey`, and at `54a74441f`
  `tts.cartesiaKey` (changed in v0.1.190). `decider.key`,
  `decider.openrouterKey`, `decider.customKey`, `decider.workersAiToken`.
  `imageGen.key`, `imageGen.geminiKey`, `imageGen.customApiKey`. `live.key`.
- `instances[id].environment` and `instances[id].config` (free maps).
- `mcpServers[name].env`, `.headers` and `.oauth.clientSecret`
  (`server/mcp-registry.ts:126-127`, `:211-241`).
- At `54a74441f` (changed in v0.1.190): the custom headers of an
  OpenAI-compatible server, and `browserProfiles[].cdpUrl`, which only the
  file can set. See the section "Changes up to `54a74441f`", items 4 and 5.

### 3.3 Give a key (no desktop app)

1. The client sends `PUT /api/config` (or `PATCH`) with a patch, for example
   `{"openai":{"key":"<value>"}}` (`src/components/keys/key-save.ts:26`).
2. Only a caller with the admin scope passes. A client-scope session gets 403
   "this session lacks the admin scope" (`server/request-auth.ts:509-516`,
   `:679-682`). A bot shell on a shared server gets 403 (`:714-725`).
3. The route checks the patch against `appConfigPatchSchema`
   (`server/config.ts:413-414`, `:562-568`). A bad patch gets 400 with the
   field path and the schema message, not the value (`server/schema.ts:12-17`).
4. The route refuses a second save while one runs: 409 "provider settings
   are already being updated" (`server/routes/config.ts:207`, `:276`, `:713`).
5. For five services, the route tests the key with the provider before the
   save: Composio, Postiz, the Boat token, the voice keys and the decider key
   (`server/routes/config.ts:395-503`). At `54a74441f` the voice keys
   include Cartesia (`server/routes/config.ts:537-540`), and the Boat token
   cannot be the mark `boat-sign-in` (`:295`; changed in v0.1.190). A refused key gets 400, sometimes with
   `code: "key_rejected"`. The AI provider keys are not tested here.
6. `saveConfig(patch)` merges the patch into the raw file
   (`server/config.ts:876-1000`). Section 3.4 gives the steps.
7. `syncCredentialEnv(patch)` copies each key to `process.env` of the server
   (`server/config.ts:772-816`). This is necessary because `loadConfig()`
   prefers the environment to the file (`server/routes/config.ts:609`).
8. `Object.assign(cfg, loadConfig())` refreshes the config in memory
   (`server/routes/config.ts:611`).
9. Hot reload of the changed engines (section 3.7).
10. The server sends a `config` event to each client
    (`server/routes/config.ts:690-691`).
11. The response is the status, the same shape as `GET /api/config`. It
    never holds the key (`server/routes/config.ts:704`).

### 3.4 `saveConfig`, step by step

1. Read `config.json` raw (`server/config.ts:885`). An unreadable or invalid
   file stops the save with 503. An invalid file is first copied aside as
   `config.json.unreadable-<hash>` (`server/config-backup.ts:61-70`).
2. Check the patch again with a wider schema (`server/config.ts:888`).
3. For each section in the patch, copy the stored section and assign the
   patch fields over it. A field with `null` is deleted
   (`server/config.ts:893-904`). The merge is one level deep.
4. Write a dated backup of the old text. If the backup fails, write nothing
   (`server/config.ts:990`).
5. Write the new file atomically with mode `0600` (`server/config.ts:991`).
6. Tell each `onConfigSaved` listener. Each listener gets the full file
   before and after, with all keys (`server/config.ts:889`, `:993-999`).

### 3.5 Change a key, remove a key

- **Change:** send the new value in the same field. The old value is not
  shown and not removed first.
- **Remove:** send `""`. The field stays in the file as `""`. It is not
  deleted (`server/config.test.ts:2225-2232`). `syncCredentialEnv` deletes the
  environment variable (`server/config.ts:799-803`). The flag becomes
  `configured: false`.
- `null` cannot remove a key. The key fields are not nullable, so the schema
  refuses `null` (`server/config.ts:40`, `:900-902`).
- A missing field changes nothing.
- One OpenCode provider key: `{"opencodeGo":{"providerKeys":{"NAME":""}}}`.
  The route merges the map first, so the other names stay
  (`server/config.ts:844-865`, `server/routes/config.ts:526-530`).
- An instance key (an added OpenAI-compatible server) cannot be blank
  (`min(1)`). The person changes it with `PATCH /api/instances/:id` and
  removes the whole instance with `DELETE` (`server/routes/instances.ts:469-594`).
- Whitespace: the route trims `box.token` and `tts.geminiKey` only
  (`server/routes/config.ts:263`, `:492`). It does not trim the other keys.
  `configured` comes from the trimmed value (`server/key-hint.ts:14`). The
  window trims and cleans a key before it sends it (section 5.3).

### 3.6 How a turn reads a key

`docs/research/driver-contract.md` section 4 covers the chat driver. This
section adds the path of the key.

1. `loadConfig()` reads `config.json`, then lets each set environment
   variable win, one for each key (`server/config.ts:716-754`). The test is
   `!== undefined`, so an empty variable also wins.
2. `instanceConfigs(cfg)` makes one config for each engine instance
   (`server/config.ts:1136-1198`). `injectedEnvironment` puts each key only
   into the instances of the driver that reads it, as an environment value
   (`server/config.ts:1108-1134`). An instance with its own address or its
   own key gets no workspace key, because that key would go to another host
   (`server/config.ts:1065-1106`).
3. The registry calls `driver.create` with that environment
   (`server/harness/registry.ts:198-204`).
4. The chat driver reads the key one time, at `create`, and keeps it in a
   closure (`server/drivers/openai-compat.ts:207-221`,
   `server/drivers/openai-chat.ts:84-87`). Each request sends
   `authorization: Bearer <key>` (`server/drivers/openai-chat.ts:293`).
5. A CLI engine gets the key as a variable in the environment of its child
   process, for example `ANTHROPIC_API_KEY` (`server/drivers/claude.ts:764-765`,
   `server/config.ts:1118`). A key never goes on the command line. Codex gets
   only the name of the variable on its command line
   (`server/drivers/codex-endpoint-config.ts:19-35`). (Not true for every
   path until v0.1.199: from v0.1.150 to v0.1.198 a background call of
   Codex copied a provider table of the person's `config.toml` that was
   written inline, with its token, into argv. One kind of value still goes
   to argv. See the section "Changes up to `551b3a887f`", item 1.)
6. Each child process loses the workspace variables first
   (`stripWorkspaceCredentialEnv`, `server/credential-env.ts:4-5`, `:57-60`).

A missing key: the chat driver refuses the turn with "No API key — open
Settings → AI → Providers." and its status is `unavailable`
(`server/drivers/openai-compat.ts:222-224`, `server/drivers/openai-chat.ts:517`,
`:945`). A key that the provider refuses (401 and others): the server keeps
a hash of the key, never the key, and the status says "The provider rejected
this key. Change it in Settings → AI." (`server/key-rejections.ts:1-22`).

At `54a74441f` a Live call on the Codex sign-in uses no saved key, and a
Boat call can use a sign-in in place of the key (changed in v0.1.190; see
the section "Changes up to `54a74441f`", items 2 and 3).

### 3.7 Hot reload

A changed key reaches the next turn with no restart. A test proves it: the
second request of the same bot carries the new key
(`server/provider-key-flow.test.ts:10-99`).

1. Before the save, the route records `engineLaunches(providerConfigs())`:
   each instance entry with its injected keys, and the values of the
   variables that the driver reads from the process environment
   (`server/routes/config.ts:562`, `server/config.ts:654-673`).
2. After the save, it records the same again and compares each instance
   with a deep compare. The changed instances are `changedEngines`
   (`server/routes/config.ts:666`, `server/config.ts:675-678`).
3. Before any `await`, it revokes the turn capabilities of the bots on the
   changed engines (`server/routes/config.ts:667-668`).
4. `reloadProviders` (`server/index.ts:11830-11896`):
   1. It marks the changed instances as "changing". A new turn on one of
      them gets 409 "this provider account is being updated — try again
      shortly" (`server/index.ts:7495-7497`).
   2. It stops each running turn on them, with the text "turn interrupted —
      provider settings changed" (`server/index.ts:11839`).
   3. It disposes each removed instance and calls `registry.load` for each
      kept one. `load` disposes the old object and creates a new one in the
      same place (`server/harness/registry.ts:178`, `:163-170`).
   4. It records an activity message in each stopped conversation, clears
      the marks and sends the queued messages (`server/index.ts:11855-11895`).
5. A save that changes no engine stops no turn
   (`server/managed-desktop-cleanup.test.ts:350`, `server/index.test.ts:9186`).
6. A save that changes a status but not a launch entry only clears the
   status cache (`server/routes/config-engine-effect.ts:8-30`,
   `server/routes/config.ts:627-628`).
7. A driver that fails to start with the new key becomes "unavailable" with
   its error text. The other engines are not touched
   (`server/harness/registry.ts:207-219`).

The server has no file watcher. A change that a person types into
`config.json` by hand reaches the server only at the next save or restart
(`docs/comparison.md`, Config row).
(Changed at `741b0e8684`, see the section "Changes up to `741b0e8684`",
item 7: the server still has no file watcher. A hand edit also reaches the
server through the reload of the desktop menu (since v0.1.192, section
"Changes up to `b73c43d5e`", item 1) and, on a server that is not a Cloud,
not a hosted workspace and not on Windows, through `SIGHUP`
(`server/config-reload.ts:190-203`, `server/index.ts:12182`,
`4632e41b01`).)

### 3.8 The desktop store

The packaged desktop app keeps 27 keys in `credentials.bin`, plus the
Composio key (`electron/workspace-credentials.mjs:3-31`,
`electron/credential-patch.mjs:2-32`).

**At start:**

1. The desktop reads and decrypts `credentials.bin`. It tries 5 times, with
   waits of 100, 200, 400 and 800 ms (`electron/secure-credentials.mjs:3-40`).
2. It moves each plain-text key that it finds in `config.json` into
   `credentials.bin`. The encrypted write comes first. If it fails,
   `config.json` keeps the keys and the app still works
   (`electron/workspace-credentials.mjs:57-73`).
3. It starts the server as a child process. Each key goes to the server as
   an environment variable, for example `OMB_OPENAI_API_KEY`
   (`electron/main.mjs:1111-1137`, `electron/workspace-credentials.mjs:75-82`).
   The command line is empty.

**When the person saves a key:**

1. The window calls `window.ogb.setCredential(slot, value)`, not the HTTP
   API (`src/components/keys/key-save.ts:13-27`).
2. The desktop writes the new `credentials.bin` first
   (`electron/main.mjs:2734-2742`).
3. Then it calls `PUT /api/config?secretStorage=external` with the key
   (`electron/main.mjs:2717-2731`).
4. The server writes `""` (a tombstone) in `config.json` in place of the key,
   and puts the real key only in `process.env` (`server/routes/config.ts:564-604`).
5. If the server refuses, the desktop writes the old `credentials.bin` back
   (`electron/secure-credential-state.mjs:60-76`).

**Removal:** the same call with `""`. The desktop deletes the field from
`credentials.bin`. A key removed only through `PUT /api/config` comes back at
the next start, because the store wins over an empty field in `config.json`
(`electron/workspace-credentials-save.node-test.mjs:1-5`).

**An unreadable store:** the server gets no keys, and each save fails
(`electron/secure-credential-state.mjs:40-44`). The window shows "The keys
saved on this computer couldn't be read." with "Reset saved keys". A reset
moves the file aside and restarts the app (`src/components/SavedKeysReset.tsx`,
`electron/secure-credentials.mjs:43-87`).

### 3.9 Where the Vault and the password managers connect

This is a different feature. Only the connection points are given here.

- A bot calls the tool `request_credential`. The person types the secret on
  a secure card, and the bot never sees it (`server/drivers/agents-catalog.ts:451-453`).
- The value goes into the Vault. The bot gets a one-use reference
  `secret-ref:<hex>` that lives one hour (`server/secret-vault.ts:20`,
  `:94-109`).
- When the bot adds an MCP server with that reference, the server writes a
  pointer `vault:<id>` into `mcpServers[name].env`, `.headers` or
  `.oauth.clientSecret` of `config.json` (`server/host/secret-cards.ts:371-381`).
- The server reads the pointer only when it starts, tests or calls that MCP
  server, and only for a server that the item was given to
  (`server/vault/mcp-keys.ts:4-5`, `:93-106`). A bot cannot type a pointer
  itself (`server/routes/internal-mcp.ts:167`).
- 1Password and Bitwarden items connect through the same Vault store
  (`server/index.ts:744` at `42f86aefd`, `server/vault/mcp-keys.ts:116-131`).

## 4. The data

### 4.1 The status of one key

```ts
// server/key-hint.ts:13-15
keyStatus(secret) -> { configured: boolean, last4?: string }
```

- `configured` is `true` when the trimmed value is not empty.
- `last4` is the last four characters, only when the trimmed value has 12
  characters or more (`server/key-hint.ts:6-11`).
- A client-scope caller gets the status after `withoutKeyHints`, which
  removes each `last4` at any depth (`server/key-hint.ts:33-37`,
  `server/index.ts:11672`).

The window type is the same: `SavedKey { configured: boolean; last4?: string }`
(`src/state/config-status.ts:9`).

### 4.2 `GET /api/config`

`configStatus()` builds the full status (`server/index.ts:11578-11663`).
`configForAccess` makes the view for the caller (`server/index.ts:11666-11680`).

- A `keyStatus` for each top-level provider key: `xai`, `mistral`,
  `cerebras`, `groq`, `greenference`, `modelgo`, `meta`, `deepseek`, `treg`,
  `postiz` (with `url`), `anthropic` (with `everyClaudeBot`), `openai`,
  `openrouter`, `openaiCompat` (with `url`), `opencodeGo`.
- `savedKeys`: a `keyStatus` for each key that is inside another setting:
  `ttsKey`, `fishAudioKey`, `geminiTtsKey`, `jevApiKey`,
  `openrouterDeciderKey`, `workersAiToken`, `customDeciderKey`,
  `openaiImageApiKey`, `customImageApiKey`, `geminiImageApiKey`,
  `openaiLiveKey` (`server/key-hint.ts:17-31`).
- Older flags: `tts.configured`, `decider.configured`, `helpers.own.*`,
  `imageGen.*Configured`, `live.configured`.
- `opencodeGo.providerKeys`: the names only, never the values
  (`server/index.ts:11608`). A client gets an empty list.
- `composio`: `{ configured, mode }`, and `last4` only for a key of the
  person's own (`server/index.ts:11602-11605`).
- An engine instance with a token shows `tokenSaved: true`, never the token
  and never `last4` (`server/claude-endpoints.ts:67-80`).
- At `54a74441f` (changed in v0.1.190): `box` also has `keySaved` and
  `signIn`, `openaiCompat.customHeaders` has the names and the values that
  are not secret for an admin and one `configured` flag for a client,
  `browserProfiles` has `attachedChrome` and never `cdpUrl`, and
  `live.provider` can be `"codex"`.
- The rest are plain settings: addresses, models, voices, the profile.

### 4.3 The `config` event

The server sends `{ kind: "config", ...configStatus(), seq }` on its event
stream (`server/index.ts:4677`). An admin stream gets the admin view. A
client stream gets the client view (`server/index.ts:4679`, `:4687`). The
replay buffer keeps both. A test checks that the REST view, the live event
and the replay agree for both kinds of caller
(`server/remote-sessions.test.ts:490-566`).

### 4.4 Environment variable names

Each key has one variable name that the server reads at start and writes on
save (`server/config.ts:716-754`, `:772-816`). Many names have the prefix
`OMB_` so that a provider CLI does not read them by mistake. The comment
explains it: "Never ANTHROPIC_API_KEY: an operator's stray variable must not
move every Claude bot onto API billing." (`server/config.ts:722`).

## 5. The UI

### 5.1 Where the keys are

The keys are in **Settings → AI**. The AI providers are in the Providers
list of that page. The other keys are under "Other services", one fold row
for each section (`src/components/settings/pages/PlacePages.tsx:123-141`).
The page is for admins only (`src/components/settings/settings-index.ts:49-61`).

The catalog has six sections: "AI providers", "Your own model servers",
"Voice and calls", "Computers and browser", "Apps and tools", "Helpers and
pictures" (`src/components/keys/key-catalog.ts:13-20`). It has 34 rows. Each
key row names the patch that it sends, its slot in the desktop store, a
placeholder such as `sk-ant-…`, and a "Get a key" link
(`src/components/keys/key-catalog.ts:87-216`).

A key prefix is not a gate. It only warns when a key looks like the key of a
different provider: "That looks like the {label}, not this one."
(`src/components/keys/key-catalog.ts:279-284`).

### 5.2 One key row, state by state

| State | What the row shows |
|---|---|
| Not set | A password field, "Paste your key", a "Get a key" link and a "Save" button. Save is off while the field is empty. |
| The person types or pastes | The field is `type="password"`, `autoComplete="off"`, `spellCheck={false}`. The settings window has no show and hide control. A paste that looks like a key saves at once. Enter saves, but at `54a74441f` not while an input method composes (changed in v0.1.190). |
| Saving | The chip "Saving…", then "Checking…" while the server tests the key. |
| Set | `••••••••` and the last four characters, for example `••••••••a1b2`. Screen readers hear "{label} is saved and ends in {last4}". The chip says "Connected" when the key was tested, else "Saved". Buttons: "Replace" and "Remove". |
| Replace | The field comes back with "Paste the new key" and "Cancel". Escape cancels. |
| Remove | One click. No confirmation. |
| Error | "Didn't work: {reason}", with `role="alert"`. A refused key stays saved and in view, with "Replace". |

Sources: `src/components/keys/KeyRow.tsx:16`, `:40-47`, `:169-175`,
`:295-361`, `:420-459`, and `src/locales/en.json` for the strings.

The person can never see a saved key again. A set row has no input
(`src/components/keys/KeyRow.test.ts:47`).

### 5.3 The save from the window

1. `cleanKey` removes zero-width characters, spaces at the ends and one pair
   of quotes (`src/components/keys/key-save.ts:39-43`).
2. `looksLikeKey` refuses an empty key or a key with a space: "That doesn't
   look like an API key: keys have no spaces." (`key-save.ts:35-37`).
3. `saveKey` sends the key to the desktop store or to `PUT /api/config`
   (`key-save.ts:22-27`).
4. The response is the status. The row puts it in the store and clears the
   typed value from React state (`KeyRow.tsx:216-231`).
5. For a key that the server did not test on save, the row calls
   `POST /api/keys/test` with `{ provider }` only. The key is not in that
   request: the server tests the key that it saved (`key-save.ts:54-55`).
6. Analytics get the provider, the place and the result, never any part of
   the key (`src/components/keys/KeyRow.analytics.test.ts:56-59`, `:116`).

No text in the window says that a restart is necessary. The texts say that a
key "saves and checks itself" (`src/locales/en.json:4049`).

### 5.4 Other places where a person types a secret

- An added OpenAI-compatible server: a password field. The list shows only
  the name and the address. The edit field says "Leave empty to keep the
  current key". A new address needs the key again
  (`src/components/OpenAiCompatServers.tsx:89-273`). At `54a74441f` a new
  address on another origin also removes the secret custom headers
  (changed in v0.1.190).
- At `54a74441f`: the GLM key field of the model picker (changed in
  v0.1.190; see the section "Changes up to `54a74441f`", item 6).
- OpenCode provider keys: only the names show. "Keys go only to OpenCode and
  can't be shown again." (`src/components/keys/KeyPanels.tsx:12-105`).
- The live call key: a small form in the call notice. When the key is set,
  the form is gone (`src/components/LiveKeySetup.tsx`,
  `src/components/LiveKeyNeeded.tsx:23-42`).
- No UI field takes the `environment` values of an engine instance. A person
  edits `config.json` for them.

## 6. The tests

| What the tests guarantee | Where |
|---|---|
| A saved key is not in the PUT response, the GET response, any event or the server log | `server/mistral-key-flow.test.ts:11-98`, `server/provider-key-flow.test.ts:10-99`, `server/index.test.ts:8331`, `:13185-13220` |
| A changed key reaches the next request of a running bot. `""` makes the engine unavailable | `server/provider-key-flow.test.ts:79-87` |
| A client session sees no `last4`, in REST, live events and replay. An admin sees it | `server/remote-sessions.test.ts:490-566`, `server/key-hint.test.ts:20-34` |
| A client session cannot set or clear a key | `server/live-config-auth.e2e.test.ts:8-72` |
| Each key goes only to the driver that reads it, and never to an instance with its own address | `server/config.test.ts:927-1509` (about 40 tests) |
| The environment wins over the file. `syncCredentialEnv` sets and deletes variables | `server/config.test.ts:1615`, `:1929-2018` |
| A JSON error never puts file text in the log | `server/config.test.ts:2278` |
| A save reloads only the changed engines, and stops only their turns | `server/config.test.ts:2147-2175`, `server/managed-desktop-cleanup.test.ts:350-378` |
| A refused key shows as not working until it changes. Only a hash is kept | `server/key-rejected.e2e.test.ts:11-105`, `server/key-rejections.test.ts` |
| The desktop writes `credentials.bin` before it blanks `config.json`, and rolls back on a refusal | `electron/workspace-credentials.test.mjs:219-248`, `electron/secure-credential-state.test.mjs:85-108` |
| An unreadable store is never treated as empty | `electron/secure-credentials.test.mjs:48-62` |
| The window masks a saved key and has no input for it. Analytics never get a part of a key | `src/components/keys/KeyRow.test.ts:47-67`, `KeyRow.analytics.test.ts` |

`server/config.test.ts` has 185 tests (233 cases with the table rows). The
counts come from the source text. Nobody ran the tests.

## 7. Ours compared

What we have now:

- `crates/bot-desktop/ui/src/features/settings/SettingsDialog.tsx:69`, `:150`:
  an "API key" field, `type="password"`, `autoComplete="off"`. The value is
  React state only. Nothing saves it and no code reads it
  (`docs/settings.md`).
- No Rust code holds a key. `bot-core`, `bot-engine` and `bot-cli` have no
  settings code yet.

What we plan:

- Step 6.4: `redact(text)` replaces known secret values and key patterns
  (`docs/plan/README.md`, step 6).
- Step 6.5: a `Secret` type whose `Debug` output is `[redacted]`
  (`docs/plan/README.md`, step 6).
- Step 6 choice: the key in the settings file, or in the keychain of the
  operating system (`docs/plan/README.md`, step 6).
- Step 7.6: Tauri commands to load and save settings. "The window never gets
  the saved key back, only 'a key is set'" (`docs/plan/README.md`, step 7).
- Decision D10: a secret is never written to a log. The core runs in the
  Tauri process. There is no HTTP server (D14).
- `docs/comparison.md`: `keyring` 4 for desktop secrets, `secrecy` for
  redaction.

Where we differ from the reference:

| Point | Reference | Ours (planned) |
|---|---|---|
| Transport | HTTP `PUT /api/config` and a JSON status | Tauri commands. No HTTP server |
| Server process | A child process. Keys go to it as environment variables | The core is in the same process. No hand-off is necessary |
| Store | Three places: `config.json`, `credentials.bin`, the Vault | Not chosen (step 6) |
| What the window sees | `configured`, and `last4` for an admin | "A key is set" only (step 7.6) |
| Clients | Admin and client scopes, phones, members | One person, one window |
| Number of keys | About 40 | One provider key in part 1 |

## 8. Where we can be better

Each point has a reason.

1. **Let the compiler refuse a status with a key in it.** In the reference,
   the rule depends on `configForAccess` and on comments. A comment is
   already wrong: `server/routes/config.ts:135` says "booleans only", but the
   code returns `last4`. We can make the secret type not implement
   `Serialize`, and make the status a separate type with a `bool`. Then a
   Tauri command that returns a key does not compile. This is a wrong state
   that the compiler refuses.

2. **Decide on `last4` and write it in the rule.** The roadmap says
   "only a configured boolean". The code sends the last four characters. Two
   texts disagree. Recommendation: send no part of the key in part 1. If a
   hint becomes necessary, use the reference rule (12 characters or more)
   and change the rule text at the same time.

3. **One store, not three.** The reference has plain text in `config.json`,
   encrypted keys in `credentials.bin`, tombstones, an environment that wins
   over the file, and a migration at each start. This makes a known trap: a
   key removed through the HTTP API comes back at the next start
   (`electron/workspace-credentials-save.node-test.mjs:1-5`). Our core is in
   the Tauri process, so it can read the keychain directly with `keyring`.
   Recommendation: the key goes to the keychain only. The settings file holds
   no key. This is less code and a known problem that we do not copy.

4. **Keys out of the settings file means keys out of its backups.** The
   reference keeps 10 full backups of `config.json`, with every key. A
   removed key stays on disk for 10 more saves (`server/config-backup.ts:3`,
   `:16`). If the file has no key, a backup has no key. Mode `0600` also has
   no effect on Windows, which is our work computer (`server/atomic.ts:99`).

5. **A typed change, not a string with three meanings.** In the reference, a
   missing field means "keep", `""` means "remove", and `null` is refused for
   a key. `""` also stays in the file. We can use an enum: `Keep`,
   `Set(Secret)`, `Remove`. A remove then deletes the entry. This is a wrong
   state that the compiler refuses.

6. **Trim and check a key in one place.** The reference server trims two
   keys of about 40 (`server/routes/config.ts:263`, `:492`). The window
   cleans keys, but another client may not. The constructor of our secret
   type can trim, refuse whitespace inside and refuse an empty value. One
   place, so less code.

7. **Keep the hot reload, but reload one entry.** The reference compares
   launch entries with their plain-text keys held in memory, and replaces only
   the changed engines (`server/config.ts:654-678`). This idea is good, and
   step 4 already makes a registry from entries. For part 1, a save of the
   key can replace the one registry entry that uses it. Stop the running turn
   of that entry with a reason, as the reference does. Do not keep copies of
   the key for the compare: compare a version number or a hash.

8. **Do not put the key in the process environment.** The reference writes
   each key into `process.env` of the server (`syncCredentialEnv`), and then
   must remove 46 names from each child process (`server/credential-env.ts:5-43`).
   Our chat driver gets the key as a constructor argument. When step 9 starts
   a CLI engine, give the key only to that child, never to our own process.
   This is a known problem that we do not copy.

9. **Redact provider error text before it reaches the window.** The
   reference passes some upstream error messages on unchanged
   (`server/routes/config.ts:402`, `:413`, `:486`), and `generateText` has no
   mask (`server/drivers/openai-chat.ts:986-991`). At `54a74441f` it masks
   the custom header secrets, but still not the API key
   (`server/drivers/openai-chat.ts:933-949`; changed in v0.1.190). A provider can repeat a key
   in its error body (`server/key-rejections.test.ts:8`). Step 6.4 redaction
   must cover each error that a command returns. The reference also skips a
   key shorter than 8 characters (`server/drivers/openai-chat.ts:526`). Our
   redaction of a known value has no reason for that limit.

10. **Ask before Remove, or give Undo.** The reference removes a key with one
    click (`src/components/keys/KeyRow.tsx:421`). Its own `DESIGN.md:385-386`
    says that a destructive confirmation focuses Cancel. A removed key cannot
    come back, because the window cannot read it. A short confirmation costs
    one dialog.

11. **At `26a102f16`: build the environment of a child from an allow
    list, and test that each engine's key names are known.** The
    reference strips a list of names, and the list misses
    `GROK_BUILD_API_KEY` (`server/credential-env.ts:95-113`). See P1549 in
    the plan file.

## 9. Not verified

- How `configChangeRows` writes the admin audit rows from the full config
  before and after a save, and whether a row can hold a key
  (`server/index.ts:1225-1230`).
- `redactSecretsInText` (`server/redact.ts`). Part 11 of the README covers
  redaction.
- Whether each place that starts a child process calls
  `stripWorkspaceCredentialEnv`. Only the function and eight callers were
  read.
- The `dispose` of the Claude and Codex instances. That a running CLI child
  stops on a reload comes from a comment (`server/index.ts:11842`) only.
- How Electron `safeStorage` behaves on Linux without a secret store. The
  code for `credentials.bin` has no check for the `basic_text` backend.
- Whether a crash record of the desktop can hold a key
  (`formatDesktopCrashRecord`).
- The companion process of a paired phone: whether it can call
  `/api/config`. (Answered at `3597bf62b6`: a phone may send only a key
  patch or a profile photo patch, `server/routes/config.ts:167-168`. See
  "Changes up to `3597bf62b6`", item 6.)
- The tool that lets a bot change settings (`routeBackedRegistry`,
  `server/index.ts:12249`) passes the config routes to a bot turn. Part 61
  covers it.
- The exact text in the window when the server is offline.
- The text of the `keys.purpose.*` strings.
- No test was run. All test facts come from reading the test files.
- At `26a102f16`: whether a `GROK_BUILD_API_KEY` set on a real server
  reaches another engine. This comes from the strip lists only.

## Changes up to `68e42e6e61` (v0.1.198), batch 23

Batch 23 checked the notes that batches 20, 21 and 22 left for this file
against the reference at `68e42e6e61` (the tag v0.1.198). Each line number
in this section is at `68e42e6e61`. Most notes were already in this file:
the letter case of the strip and the re-export at `server/config.ts:783-784`
(section "Changes up to `26a102f16`"), and the hold of a card value for
the bot of the card (section "Changes up to `68e42e6e61`").

| Change | Commit | Tag | File and line | Sections it changes |
|---|---|---|---|---|
| The saved Composio key can be a personal key (`uak_`). It is refused on a server that several people share | `4dd22cbbb6` | v0.1.198 | `server/config.ts:328`; `server/routes/config.ts:453-479`, `:663`; `server/composio-project.ts:31-33` | 3.2, 3.5 |

1. **A personal Composio key** (`4dd22cbbb6`, "Sign in with Composio and
   use your Composio For You apps"). The note of batch 22 says that the
   personal key is "a new secret kind". That is not exact.
   `composio.apiKey` was a secret field before (section 3.2). What is new:
   - The field can hold a project key (`ak_`) or a personal key (`uak_`).
     `isPersonalKey` tests the prefix `uak_`
     (`server/composio-project.ts:31-33`).
   - The stored section gets `personal: { orgId, orgName, projectId }`,
     the organization and the project that the personal key opens
     (`server/config.ts:328`). These are not secrets.
   - A save checks the shape first, then the kind. A key that is neither
     `ak_` nor `uak_` gets 400 with `code: "composio_key_kind"`
     (`server/routes/config.ts:456-459`).
   - A personal key on a server that several people share, or while
     personal keys are held, gets 403 with `code:
     "composio_personal_key_shared"` (`:461-463`). The text says: "On a
     computer several people share, a personal Composio key would give
     everyone's bots your own apps, so it isn't used here. Save a project
     key (it starts with ak_) instead."
     (`server/composio-users.ts:338`).
   - A key that the person clears also clears `personal`
     (`server/routes/config.ts:478`).
   - On the desktop, the key is still a tombstone in `config.json`
     (`server/routes/config.ts:663`), as before.
   - "Sign in with Composio" saves the key that it gets "as a pasted one"
     (the commit text). Its backend (`server/composio-sign-in.ts`) was not
     read here. Batch 24 read it: see "Changes up to `741b0e8684`", item 2.
2. **No text shape for the Composio keys.** The redaction list has no
   shape for `ak_` or `uak_` (`shared/redact.ts:16-38`). A saved key is
   masked as a value, but a key that a person pastes in a chat is not
   found by its shape. P1639 of [`../../plan/connected-apps.md`](../../plan/connected-apps.md)
   proposes the shapes.
3. **Lines that moved** in the section "Changes up to `26a102f16`", from
   `26a102f16` to `68e42e6e61`: `server/drivers/acp/core.ts:342` is
   `:344`, and `server/instance-fleets.ts:42` is `:43`. The other cites of
   that section do not move: `server/credential-env.ts`,
   `server/bot-box/env.ts`, `server/bot-box/broker-mcp.ts`,
   `server/routes/x-research.ts`, `server/research.ts`,
   `server/x-research.ts` and `server/image-generation-config.ts` have no
   diff, `server/config.ts` changes only lines in place, and
   `server/drivers/grok-build/driver.ts:147`, `:210` and
   `server/drivers/claude.ts:115-130` stay.
4. **A note that is outside the backend.** Batch 21 noted that the
   redaction of the output of the SSH setup of an own server covers only
   `omb_*` tokens and pairing codes. That code is in `electron/`, so the
   backend rule leaves it out (`MEMORY.md`, 2026-12-02).
5. **Problems of `changelog.md` section 5.** "A secret or an access right
   in the wrong place": the reference refuses a personal key on a shared
   server, so one person's apps do not go to every bot. A pasted key in a
   chat is still not masked by its shape.

Not verified:

- Whether `GET /api/config` sends the `personal` fields (`orgName`) to a
  client session. The status code of `composio` was not read again.
- What `personalKeysHeld()` counts (`server/composio-session.ts`, not
  read).

## Changes up to `741b0e8684` (after v0.1.198)

Each line number in this section is at `741b0e8684` (2026-12-07, the
`main` of the reference after the tag v0.1.198 = `68e42e6e61`, with no
tag). Batch 24 reads the commit `3da2f0278f` for this file, and applies
the notes that batch 23 and the first wave of batch 24 left for it. The
details of the three commits of the security group are in
[`security-model.md`](security-model.md), section "Changes up to
`741b0e8684` (after v0.1.198)".

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| Each verb of a secret card checks the thread and the own person | `3da2f0278f` | `server/routes/secret-cards.ts:116-123` | 3.9, 5.4 |
| The start of the server keeps the valid parts of a bad `config.json` | `ae6bcd3537` (another group) | `server/config.ts:662`, `server/stored-config.ts:68-144` | 3.6 |
| A reload of `config.json` revokes the changed MCP grants, and `SIGHUP` starts a reload (pass 2) | `4632e41b01` (another group) | `server/config-reload.ts:153`, `:190-203` | 3.7, "Changes up to `b73c43d5e`", "Changes up to `26a102f16`" |

1. **A secret card answers only to its own person** (`3da2f0278f`). The
   person of the conversation types a secret into the card. Another
   member or an admin may not answer it for that person
   (`server/routes/secret-cards.ts:25-33`). Before the fix, the verbs
   `provided`, `resume` and `dismiss` checked neither the thread nor the
   person. Now they give 404 for a thread that the session cannot see and
   403 for another person (`:121-123`). `save` and `use` had the two
   checks already (`:60-62`, `:76-78`). The route never echoes or logs a
   value (`:5`). The fix changes no stored value.
2. **The backend of "Sign in with Composio"** (`4dd22cbbb6`, v0.1.198).
   The batch 23 section of this file did not read it. This batch read the
   poll and the route:
   - `poll` asks the provider at most every few seconds, with the PKCE
     secret of the sign-in in a header (`server/composio-sign-in.ts:51-62`).
   - When the provider says "linked", `poll` gives the personal key one
     time and forgets the sign-in. The key "then lives only where it is
     saved" (`:51`, `:73-75`). A key that does not start with `uak_` is
     refused (`:74`).
   - `GET /api/connectors/composio-sign-in` returns the result of `poll`
     (`server/routes/composio-users.ts:7`, `:59-64`). The window then
     saves the key "as a pasted one" (`:7`). The route refuses a project
     that several people share (`:61`).
   - On the packaged desktop, a loopback request needs the header of the
     window only for a route in `mutatingPublicRoute`
     (`server/request-auth.ts:803-805`). That list has no row for this GET
     (`:702-729`). (At `551b3a887f` the lines are `:805-807` and
     `:702-731`, and the list still has no row for this GET. It has a new
     row for `GET /api/mcp/servers`: section "Changes up to
     `551b3a887f`", item 3.) So a local program that polls first after the approval
     gets the key, and the window gets `none`. This is derived from the
     code and not tested. P99 of [`../../plan/security-model.md`](../../plan/security-model.md)
     has the same fact.
3. **A bad value in `config.json` no longer drops the whole file at
   start** (`ae6bcd3537`, another group). `loadConfig` now reads the file
   with `readStoredConfig` (`server/config.ts:662`). When the schema
   refuses the file, the server removes one bad value at a time and tries
   again (`server/stored-config.ts:68-113`). Before, it ignored the whole
   file and used the defaults. Facts for the secrets:
   - The warning names only the path of each dropped value, never the
     value and never an unknown key name, "either can quote the file's
     text" (`:94-103`, `:127`).
   - A save still works on the raw JSON of the file
     (`server/config.ts:846-849`, `server/config-backup.ts:43-58`). So a
     value that the start dropped stays on disk. A file that is not JSON
     still stops a save (`server/config.ts:848`).
   - A browser profile with a bad `cdpUrl` is dropped whole, so that a bot
     does not attach to the person's own Chrome (`server/stored-config.ts:50-51`).
   - The older warning of two switches still shows up to 80 characters of
     a bad value (`server/config-switches.ts:35`).
4. **Notes that this file has already.** The mask of the Vault for each
   bot (`6a5d8a1370`) is in the section "Changes up to `68e42e6e61`
   (v0.1.198)". The strip of each letter case and the re-export of
   `stripCredentialEnv` (`server/config.ts:783-784`, no change) are in the
   section "Changes up to `26a102f16`".
5. **Problems of `changelog.md` section 5.** "A secret or an access right
   in the wrong place": the card fix closes one more route of the card.
   "A file written over after a failed read": the new start-time recovery
   does not write the file, and a save keeps the values that the start
   dropped (item 3). Item 7 closes one more case of the first theme: an old
   broker token after a reload.
6. **Corrections in place.** Item 1 of the batch 23 section said that the
   backend of the Composio sign-in was not read. A note there points to
   item 2. The complete read (pass 2) adds notes at three more places:
   item 1 of the section "Changes up to `b73c43d5e`" (the reload logs
   nothing), the end of section 3.7 (no reload of a hand edit) and "A
   removed key stops sooner" of the section "Changes up to `26a102f16`"
   (the MCP grants). Each note points to item 7.
7. **The reload of `config.json` revokes MCP grants, and `SIGHUP` starts
   it** (`4632e41b01`, another group). Found in pass 2.
   - A reload that applies `mcpServers` now revokes the broker tokens of
     each changed or removed server, as a save does
     (`server/config-reload.ts:153`). Before, the reload of the desktop
     menu applied the new `mcpServers` and revoked nothing. So an old
     token kept the old headers of a server until the conversation
     stopped using it.
   - The compare leaves out `resultBudget`
     (`server/bot-box/broker-mcp.ts:34-38`, `:41-44`). A save uses the
     same function (`:47-49`).
   - On a server that is not a Cloud and not a hosted workspace, and not
     on Windows, `SIGHUP` reloads the file (`server/config-reload.ts:190-203`,
     `server/index.ts:12182`). The CLI `serve` passes the signal to its
     child (`server/cli.ts:803`, `:805`).
   - A reload by the signal logs one line. It has the names of the
     sections, or a fixed reason, never the text of a schema error. The
     comment: "Never log raw schema/unreadable error text: validation
     errors (e.g. header placeholders) can reflect config values"
     (`server/config-reload.ts:167-179`, `:169`).
   - The route `POST /api/config/reload` still answers the desktop main
     process with the schema message (`server/config-reload.ts:132`,
     `server/routes/config-reload.ts:27`). The reference's own comment
     now says that such a message can reflect a value of the file. That
     answers in part the open point of the section "Changes up to
     `b73c43d5e`", item 1. The reply goes only to the main process of the
     desktop app.

8. **Notes of the engines worktree of batch 24.**
   - The tests of the card fix are in
     `server/routes/secret-cards.test.ts:127-163`. A card that the
     person cannot see gets 404 and calls nothing (`:156-162`). A card
     of another person gets 403 (`:150-153`).
   - The doctor check of file modes now lists the mailbox key and its blob
     (`acc5b71bd6`). The list also has the key and the two blobs of the
     Vault and `mcp-oauth.json`, which holds MCP OAuth tokens in plain text
     (`server/doctor/checks/secret-modes.ts:11-21`). The check reads only
     the mode of each file, not its content.

### Lines that moved

From `68e42e6e61` to `741b0e8684`, for each file that this file cites and
that changed. This batch did not read the behaviour of the commits of
other groups.

| File (lines at `741b0e8684`) | Rule | Commits |
|---|---|---|
| `server/bot-box/box.ts` (554) | from 179: +2, from 184: +4 | `6e6417413f`, `4ff873bdc5` |
| `server/bot-box/broker-mcp.ts` (114) | from 34: +12, from 39: +10 | `4632e41b01` |
| `server/cli-probe.ts` (96) | from 8: +1, from 10: +5, from 57: +16 | `1257c5152e` |
| `server/config-reload.e2e.test.ts` (80) | from 54: +26 | `4632e41b01` |
| `server/config-reload.test.ts` (280) | from 1: +1, from 5: +3 | `4632e41b01` |
| `server/config-reload.ts` (204) | from 3: +1, from 5: +2, from 136: +3, from 150: +4, from 162: +43 | `4632e41b01` |
| `server/config.test.ts` (2795) | from 163: +1, from 2444: -1, from 2449: +1, from 2453: +110 | `ae6bcd3537` |
| `server/config.ts` (1191) | from 33: +1, from 514: -1, from 671: +0 | `ae6bcd3537` |
| `server/contracts.ts` (735) | from 11: +1, from 408: +4, from 410: +6 | `c432fe4df9`, `1257c5152e` |
| `server/drivers/acp/core.ts` (1514) | edits in place, no shift | `1257c5152e`, `38138f8d0e` |
| `server/drivers/agents-catalog.ts` (924) | edits in place, no shift | `442707e6ad` |
| `server/drivers/claude.ts` (1794) | edits in place, no shift | `3cb7826dba` |
| `server/drivers/grok-build/driver.ts` (278) | from 15: +1, from 26: +10, from 153: +17, from 155: +22, from 163: +24, from 184: +28, from 227: +35, from 232: +36 | `c432fe4df9` |
| `server/drivers/openai-chat.ts` (995) | from 133: +3 | `c35180ff2f`, `6e4b15e01c` |
| `server/drivers/openai-compat.ts` (498) | from 121: +4 | `6e4b15e01c` |
| `server/drivers/pi.ts` (1000) | edits in place, no shift | `1257c5152e` |
| `server/harness/registry.ts` (778) | from 737: +3 | `93a473ee5d` |
| `server/host/browser.test.ts` (931) | from 11: +1, from 173: +4 | `a4962d2749` |
| `server/host/browser.ts` (998) | from 14: +2, from 165: +12, from 181: +13, from 717: +15, from 720: +34 | `6cd9fd92ae` |
| `server/index.test.ts` (15368) | from 3: +1, from 261: +0, from 8537: +3 | `c8c97580a9`, `ae6bcd3537` |
| `server/index.ts` (15150) | from 453: -1, from 5301: -2, from 5311: -1, from 8079: +0 | `3541e318b8`, `2c91b4e170`, `933a6414a6`, `3f823c0fb7`, `2d13d4193d`, `93a473ee5d`, `482be8c488`, `4632e41b01`, `e0c9e88c80`, `cfb53c5be4`, `7b94f66a10`, `7724310fa8`, `a45456b805`, `941cbffb64`, `bb49abefd7`, `442707e6ad`, `6cd9fd92ae` |
| `server/instance-fleets.ts` (112) | from 44: +1, from 81: +2 | `38138f8d0e` |
| `server/request-auth.ts` (843) | from 338: +5, from 414: +6, from 579: +9 | `258bb4dfda`, `482be8c488` |
| `server/routes/instances.ts` (709) | from 114: +15 | `adbf675dcf` |

- `server/config.ts:328` (the Composio section, batch 23) is `:329`.
  `:783-784` does not move.
- `server/request-auth.ts:693-720`, `:794-796` (item 2) are `:702-729`,
  `:803-805`.
- `server/drivers/grok-build/driver.ts:147`, `:210` (section "Changes up
  to `26a102f16`") are `:157`, `:238`.
- `server/drivers/acp/core.ts:344` and `server/instance-fleets.ts:43`
  (batch 23 section): `core.ts` changes only in place, so `:344` stays.
  `instance-fleets.ts` moves +1 from 44, so `:43` stays.
- `server/bot-box/broker-mcp.ts:34-39`, `:26-32` (section "Changes up to
  `26a102f16`", "A removed key stops sooner") are `:34-44` (the compare)
  and `:47-49` (the save hook), and `:26-32` stays.
- `server/config-reload.ts:8-10`, `:28-30`, `:87-98`, `:130`, `:142`
  (section "Changes up to `b73c43d5e`", item 1, at `b73c43d5e`) are
  `:10-12`, `:30-32`, `:89-100`, `:132`, `:145` at `741b0e8684`.

### Not verified

- Whether a person sees the warning of a dropped value in the app, or
  only in the log.
- The behaviour of the commits of other groups in the table above. Pass
  2 read only the hunks of the cited lines, and item 7.

## Changes up to `551b3a887f` (v0.1.199 and after)

Each line number in this section is at `551b3a887f` (2026-12-08, the
`main` of the reference after the tag v0.1.199 = `e096d48b4c`). Batch 25
reads the Codex part of the security fix `016ad5873d` (v0.1.199) for this
file. The other two parts of that commit (the limit of the broker for each
`/64` and the auth of the MCP listing) belong to other files. Item 3 only
points to the second one. This batch also applies the notes of the first
wave of batch 25.

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| A token or a header in an inline table of `config.toml` no longer goes to argv | `016ad5873d` | `server/drivers/codex-config-provider.ts:1-4`, `:100-148`, `:160-183` | 3.6 item 5 |
| A kept engine launch never holds the bot's own MCP servers | `bfefcb28e6`, `d29f7bbd14` (another group) | `server/engine-prestart-saved.ts:1-4`, `:27-30`, `:77-86` | 5.1 |
| The MCP listing is a loopback route for the window only | `016ad5873d` (another file) | `server/request-auth.ts:711-714` | 1 |

1. **Codex: the provider table of `config.toml` and argv** (`016ad5873d`,
   v0.1.199).
   - A background call of Codex (for example the memory text) runs
     `codex exec --ignore-user-config`. That flag skips the person's
     `config.toml`. So the server copies the provider table of that file
     into `-c` options of the command line
     (`server/drivers/codex-config-provider.ts:1-4`, `:20-39`). The call
     uses this copy only when the bot has no local provider and no plan
     sign-in (`server/drivers/codex-background-text.ts:84-86`,
     `server/drivers/codex.ts:1422`, `:1456`).
   - The bearer token (`experimental_bearer_token`) goes into a variable
     of the child's environment, and argv gets only the name of that
     variable as `env_key` (`:164-165`, `:178-181`). Each header of
     `http_headers` that is a string goes into its own variable, and argv
     gets `env_http_headers.<name>` with the name of the variable
     (`:169`, `:174-176`). The names start with the product prefix, then
     `_CODEX_<provider>_TOKEN` or `_HEADER_<n>` (`:162`).
   - **The bug that the commit closes.** Before, the parse kept an inline
     table as one value. A provider written as
     `mygw = { ..., experimental_bearer_token = "..." }`, or headers
     written as `http_headers = { Authorization = "..." }`, went into argv
     as written, with the token. `ps` shows argv to each user of the
     computer. The file came in `6bb2f019b7` (2026-11-08, first in the tag
     v0.1.150), and its first version had this path. So the releases
     v0.1.150 to v0.1.198 had it.
   - Now an inline table splits into one entry for each key, nested ones
     too (`leaves`, `:112-124`; `splitInline`, `:127-148`). A table that
     does not parse gives no entry (`:114-115`, `:120`). A header that is
     not a string is left out, not copied (`:170-171`). The comment now
     states it as a security rule (`:1-4`).
   - Tests: `server/drivers/codex-background-text.test.ts:168-186` (an
     inline header and an inline token stay out of argv) and `:188-193`
     (an odd header and a broken inline table are left out).
   - **What still goes to argv.** Each other key of the table is copied as
     written (`:167-172`). The rule is a deny list: only the bearer and
     `http_headers` move. A stub run of the function at `551b3a887f` with
     `query_params = { "api-key" = "..." }` gave
     `-c model_providers.mygw.query_params.api-key="..."` in argv. Whether
     Codex sends `query_params` as a credential is not verified.
   - Before v0.1.199 the claim of section 3.6 item 5 ("A key never goes
     on the command line") was wrong for this path. A note there points
     here.
2. **A kept engine launch and the person's keys** (`bfefcb28e6` and
   `d29f7bbd14`, both in v0.1.199; note of `batch-25/store/D-settings.md:171`
   and `batch-25/engines/turn-lifecycle.md:55`, `:58`).
   - `bfefcb28e6` keeps the last launch of each bot in
     `engine-launches.json`, so that the first conversation after a
     restart can start its engine early. Its rule: "no bearer is ever
     written". Each bearer of the server becomes a placeholder, and a
     launch that still holds anything shaped like a secret is not kept
     (`server/engine-prestart-saved.ts:1-4`, `:43-55`). The shapes are
     regular expressions for the value and for the name of a variable
     (`:19-23`).
   - But the launch of the bot's own MCP servers holds the person's keys
     after the Vault lookup, "in names and shapes no pattern can know"
     (`:27-29`). The patterns did not catch them, so `bfefcb28e6` wrote
     them to the file (mode `0600`).
   - `d29f7bbd14` (the next day) never keeps a launch that mounts a
     `custom` server (`:30-41`, `:45`). At load it drops such a launch
     from an older file and writes the file again at once (`:77-86`). The
     file, `prepared-threads.json` and `mcp-lists` are now left out of
     the workspace backup (`server/workspace-backup.ts:50`).
   - Both commits are after `741b0e8684` and before the tag v0.1.199. So
     no tagged release wrote the keys. A build of `main` between the two
     commits did.
   - What stays: each other launch is kept when no pattern matches. The
     rule is again a deny list (`:21-23`, `:53`).
3. **The MCP listing is a route of the window only** (`016ad5873d`,
   another file owns it). On the packaged desktop, `GET /api/mcp/servers`
   now needs the header of the window from a loopback client. The
   comment says the listing hands out "the keys an MCP server's URL or
   arguments hold" (`server/request-auth.ts:711-714`). So that route sends
   stored secrets to a client. It is one more exception to the rule of
   section 1 ("No endpoint may return a key"). This batch did not read the
   route itself.
4. **Problems of `changelog.md` section 5.** "A secret or an access right
   in the wrong place": items 1, 2 and 3. Item 1 closes a path that
   released versions had. Item 2 opened and closed a path inside one
   release. In both, a list of the bad shapes let a secret out, and a
   list of the good names would not have. No other theme of section 5 is
   in the range for this file.
5. **Notes that this file has already.** Batch 24 item 8 (the tests of the
   card fix and the doctor check) is in the section "Changes up to
   `741b0e8684`". `server/routes/secret-cards.ts`,
   `server/routes/secret-cards.test.ts` and
   `server/doctor/checks/secret-modes.ts` have no diff in the range, so
   their lines hold.

### Lines that moved

From `741b0e8684` to `551b3a887f`, for each file that this file cites and
that changed. This batch did not read the behaviour of the commits of
other groups, except as items 2 and 3 say.

| File (lines at `551b3a887f`) | Rule | Commits |
|---|---|---|
| `server/bot-box/env.ts` (97) | one line changed in place (`:32`), no shift | `bfefcb28e6` |
| `server/config-backup.ts` (196) | from 146: +1 | `a0a5de52d4` |
| `server/config.ts` (1191) | edits in place (`:34`, `:389`), no shift | `d7ece5d3b3` |
| `server/decider/config.ts` (100) | from 3: +1, from 12: +2, from 69: +3, from 71: +5, from 93: +7 | `d7ece5d3b3` |
| `server/drivers/claude.ts` (1794) | edits in place, no shift | `3da8392808`, `bfefcb28e6` |
| `server/drivers/openai-chat.ts` (995) | from 565: +2, from 779: +4, from 781: +29, from 791: +28, from 796: +26, from 809: +22, from 817: +21, from 821: +22, from 825: +20, from 840: +8, from 867: -1, from 895: +0 | `37e62952ef`, `9ad7c8677e` |
| `server/drivers/pi.ts` (1000) | edits in place, no shift | `37e62952ef` |
| `server/host/browser.test.ts` (946) | from 26: +1, from 188: +15 | `37e62952ef` |
| `server/index.test.ts` (15405) | from 9132: +1, from 9153: +2, from 9161: +3, from 13733: +5, from 13770: +37 | `6dc967dce3`, `34057b388f`, `00ad8bb789` |
| `server/index.ts` (14915) | many hunks, see the note below | many |
| `server/remote-sessions.test.ts` (628) | from 237: +2 | `d4b921748a` |
| `server/request-auth.ts` (845) | from 713: +2 | `016ad5873d`, `74723688cc` |
| `server/routes/instances.ts` (708) | from 31: +1, from 32: +2, from 135: -3, from 541: -2, from 549: -1 | `74723688cc` |

- `server/request-auth.ts:702-729` and `:803-805` (item 2 of the section
  "Changes up to `741b0e8684`") are `:702-731` and `:805-807`.
- `server/index.ts:12182` (the `SIGHUP` reload, item 7 of the section
  "Changes up to `741b0e8684`") is `:12181`.
- `server/routes/instances.ts:469-594` is `:466-593`, and `:544-566` is
  `:542-565`. `:78-85` stays.
- `server/drivers/openai-chat.ts:84-87`, `:248`, `:293`, `:467`, `:517`,
  `:526` and `:933-949`, `:986-991` do not move.
- `server/remote-sessions.test.ts:490-566` is `:492-568`.
- No cite moves in `server/config.ts`, `server/drivers/claude.ts`,
  `server/drivers/pi.ts` or `server/bot-box/env.ts`.
- These files have no diff in the range: `server/bot-box/box.ts`,
  `server/bot-box/broker-mcp.ts`, `server/cli-probe.ts`,
  `server/config-reload.ts` and its two tests, `server/config.test.ts`,
  `server/contracts.ts`, `server/drivers/acp/core.ts`,
  `server/drivers/agents-catalog.ts`, the driver of the SDK coding engine,
  `server/drivers/openai-compat.ts`, `server/harness/registry.ts`,
  `server/host/browser.ts`, `server/instance-fleets.ts`,
  `server/routes/secret-cards.ts` and its test,
  `server/composio-sign-in.ts`, `server/routes/composio-users.ts`,
  `server/stored-config.ts`, `server/config-switches.ts`, `server/cli.ts`
  and `server/doctor/checks/secret-modes.ts`.

### Not verified

- Whether Codex sends `query_params` as a credential, and whether a
  person puts a key there. The stub run shows only that the value reaches
  argv.
- What `GET /api/mcp/servers` returns. This batch read only the row and
  the comment in `server/request-auth.ts`.
- Whether a build between `bfefcb28e6` and `d29f7bbd14` reached people,
  for example as a nightly build.

## Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

Each line number in this section is at `3597bf62b6` (2026-12-10, the tag
v0.1.201). The tag v0.1.200 = `a475ee0999` is in the range. This batch
reads one commit of the range for this feature: `2493e50be8` ("mask held
secrets over the original text, in one pass", v0.1.200). The release notes
have no line for it. Items 6 and 7 come from the notes of the other
readers of batch 26 (`372ee8c9fb`, v0.1.201; `06283592b4`, v0.1.200 and
v0.1.201). Items 8 and 9 come from the catch-up after batch 26: the notes
of the engines and store worktrees (`batch-26/engines/lead.md:47`,
`:46`; `batch-26/store/D-settings.md:108`). The change of the Bitwarden
fill (`08143731d8`) is in [`vault-bitwarden.md`](vault-bitwarden.md).

| Change | Commit | File and line | Sections it changes |
|---|---|---|---|
| The card vault masks all held values in one pass over the original text | `2493e50be8` | `server/secret-vault.ts:277-291` | "Changes up to `68e42e6e61` (v0.1.198)" item 1 |
| A phone may write more key kinds, and the address of an OpenAI-compatible server with its key | `372ee8c9fb` | `server/provider-key-check.ts:13-20`, `:22-26`, `:28-42` | "Not verified" of an older section (the companion and `/api/config`) |
| The login of the sign-in mail server keeps a stray `%` | `06283592b4` | `server/sign-in-mail.ts:33`, `:46`, `:50` | none |
| The Codex fix of v0.1.199 holds, and the other keys of the table still go to argv | none (no diff) | `server/drivers/codex-config-provider.ts:167-172` | "Changes up to `551b3a887f`" item 1 |
| The Qoder key goes into the strip list and into a new list of the box, by hand. `GROK_BUILD_API_KEY` is in neither | `c241ac559c` (v0.1.200, another group) | `server/credential-env.ts:92-114`; `server/bot-box/env.ts:50`, `:67`, `:76`, `:106-108` | "Changes up to `26a102f16`", "One strip for every letter case" |

1. **What leaked before the fix.** `SecretVault.scrub` masked the held
   values entry by entry. Each entry searched the text that an earlier
   entry had already changed. `hold` sorts the forms longest first only
   inside one entry. So when one held value was the start of another held
   value, and the shorter one was held first, the mask ate the front of
   the longer one. The tail of the longer value stayed readable.
   - Example from the test: values `secret123` and `secret123456`. The
     text `code secret123456` became `code ••••••456`
     (`server/secret-vault.test.ts:197-208`).
   - A copy of the old loop, run with Node, gave the same result.
2. **What the code does now.** The scrub collects each live form, that
   the viewer may use, that the original text holds. It sorts them
   longest first and replaces them with one regular expression (the forms
   escaped by `escaped`, `:30`, flag `u`) over the original text
   (`server/secret-vault.ts:277-291`). The comment says why: "a shorter
   value ate the front of a longer one and that longer one's tail came
   back readable" (`:287-288`).
3. **What still leaks.** A copy of the new code and of the scrub chain,
   run with Node, gave these results. Each case shows the readable rest.
   - **Two scrubbers.** `scrubHeldSecrets` runs each scrubber in turn, and
     each one reads the text that the one before changed
     (`shared/redact.ts:151-157`). The Vault store scrubber
     (`server/index.ts:739`) is registered before the scrubber of the card
     vault (`server/host/secret-cards.ts:175`). With `secret123` saved in the
     Vault and `secret123456` held by a card, the text `code secret123456`
     becomes `code ••••••456`.
   - **Two viewers.** The chain runs each scrubber once for each viewer,
     the bot and each bot that shares its browser (`shared/redact.ts:155`).
     When the bot may use `secret123` and its mate may use
     `secret123456`, the result is again `code ••••••456`.
   - **Two values that overlap but start at different places.** The
     regular expression takes the leftmost match. For `abcdXYZ1` and
     `XYZ1-longer-tail` in the text `abcdXYZ1-longer-tail`, the result is
     `••••••-longer-tail`. 12 of the 16 characters of the second value
     stay readable.
   - `HeldSecrets.scrub` of the Vault store did not change. It still
     masks form by form over the changed text, but over one list sorted
     longest first (`server/vault-store.ts:683-685`, `:690-703`). So the
     start case is masked there. For the overlap case it gives
     `abcd••••••`. Its one-time codes are masked after the values, on the
     changed text (`:694-701`).
4. **How likely each case is.** A value must be at least 4 characters to
   be a form (`MIN_SECRET`, `server/vault-store.ts:614`). The cases need
   two held values that share characters. This is rare for random keys,
   but common for passwords that a person makes from one base word.
5. **Problems of `changelog.md` section 5.** "A secret or an access right
   in the wrong place": yes. The fix closes the case inside one scrub call
   of the card vault. Item 3 lists the cases that stay open. No other
   theme of section 5 is in the range for this feature.
6. **The keys that a phone may write** (`372ee8c9fb`). A paired phone may
   change only a key patch or the profile photo through `/api/config`.
   Any other patch gets 403 "From a phone, only API keys and your profile
   photo can be changed" (`server/routes/config.ts:167-168`).
   `PHONE_KEY_FIELDS` now lists `deepseek` (`key`), `opencodeGo`
   (`apiKey`) and `openaiCompat` (`key`, `url`, `model`)
   (`server/provider-key-check.ts:13-20`). Before, the comment said "a
   key, never a URL", and `openaiCompat` was not in the list, because it
   carries an address. The DeepSeek and OpenCode keys are saved without a
   check, as the desktop saves them (`:13`). `isPhoneKeyPatch` takes a
   `url` only with a key that is not empty, and only when
   `isPhoneProviderUrl` passes: `https`, no `@`, `?`, `#` or space in the
   host, at most 2048 characters (`:22-26`, `:28-42`, the key rule at
   `:39-40`). So "a saved key never follows an address a phone chose"
   (`:28-30`). The desktop process keeps a second copy of these rules.
   See [`security-model.md`](security-model.md), section "Changes up to
   `3597bf62b6`", part 3.
7. **The login of the sign-in mail server** (`06283592b4`). The SMTP user
   name and password come from the environment value
   `OMB_SIGNIN_SMTP_URL` (`server/account-signin.ts:57`). A search of
   `server/`, `shared/` and `scripts/` finds no other reader of that name
   outside the tests.
   The box self-check puts the name in its list of values that must not
   reach a bot (`server/bot-box/self-check.ts:150`). Each part is now decoded on its
   own, all or nothing: when `decodeURIComponent` throws, the part stays
   as typed (`server/sign-in-mail.ts:33`, `:46`, `:50`;
   `server/sign-in-mail.test.ts:18-19`). Before, a stray `%` threw, and
   the sign-in failed with the text "the mail server refused it"
   (`server/account-signin.ts:121-125`). The server logs only the error
   message (`:123`). The message of that `URIError` is "URI malformed"
   in the local Node, with no part of the password (run with Node, not
   with the server). See
   [`security-model.md`](security-model.md), section "Changes up to
   `3597bf62b6`", part 12.
8. **The Codex fix of v0.1.199 holds** (catch-up note of
   `batch-26/engines/lead.md:47`). No commit of the range changes
   `server/drivers/codex-config-provider.ts`,
   `server/drivers/codex-background-text.ts`, `server/drivers/codex.ts` or
   `server/drivers/codex-background-text.test.ts` (`git diff` of the range
   is empty). So item 1 of the section "Changes up to `551b3a887f`" is
   still true at `3597bf62b6`, with the same lines. Each key of the
   provider table other than the bearer and the string headers still goes
   to argv as written (`server/drivers/codex-config-provider.ts:167-172`,
   the copy at `:171`).
9. **A new engine key goes into two lists by hand** (`c241ac559c`, "Add
   Qoder as a built-in ACP engine", v0.1.200; catch-up note of
   `batch-26/engines/lead.md:46` and `batch-26/store/D-settings.md:108`).
   - `QODER_PERSONAL_ACCESS_TOKEN` is a new line of the provider strip
     list (`server/credential-env.ts:113`). The list is now
     `:92-114`.
   - The box allow list gets the prefix `QODER_` (`server/bot-box/env.ts:52`).
     A prefix admits every key of an engine to every box. So the commit
     adds a second list, `BOX_ENV_OWN_ENGINE_ONLY`, with this one name
     (`:67`). A name in that list is refused (`:76`), unless the spawn
     lists it in its `allow` (`:75`). `spawnAllowEnv` puts a name in `allow` only
     when the driver names it in its `credentialEnv` (`:106-107`). The
     ACP driver uses it for each spawn
     (`server/drivers/acp/core.ts:353`, `:529`, `:1422`). The test:
     `server/bot-box/env.test.ts:131-132`.
   - `GROK_BUILD_API_KEY` is in neither list. The prefix `GROK_` still
     admits it to every box (`server/bot-box/env.ts:50`, `:78`), and the
     strip list still does not name it (`server/credential-env.ts:92-114`).
     So the fact of the section "Changes up to `26a102f16`" ("is on no
     strip list") holds. The engine itself still deletes its names by exact
     spelling (`server/drivers/grok-build/driver.ts:159`, `:250`).
   - Problem of `changelog.md` section 5: "A secret or an access right in
     the wrong place". The new key is guarded. The way it is guarded is a
     list by hand again, and the list does not hold the key of the SDK
     coding engine.

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/secret-vault.ts`: the lines up to 25 do not move. The new
  function `escaped` adds 3 lines at `:30-32`, so from 32, +3. `scrub`
  was at `:274-284` and is now at `:277-291`. From 287, +7. So `:87` is
  `:90`, `:94-109` is `:97-112`, `:107` is `:110`, `:109` is `:112`,
  `:146-147` is `:149-150`, `:149` is `:152`, and `:290-295` (the cap of
  the holds) is `:297-302`. `:3-6`, `:20`, `:21`, `:22` and `:23` hold.
  The test file adds `:197-208`.
- `server/vault-store.ts`, `shared/redact.ts` and
  `server/host/secret-cards.ts` have no diff in the range.
- No other cited file of this page is in the diff of the two commits of
  this feature. This batch did not map the cites of other files.
- Items 6 and 7 bring in `372ee8c9fb` and `06283592b4`. They change
  `server/provider-key-check.ts`, `server/routes/status.ts` and
  `server/sign-in-mail.ts`. The cites of these files in older sections
  were not mapped to `3597bf62b6`.
- Catch-up after batch 26, for the files of items 8 and 9:
  - `server/drivers/codex-config-provider.ts`,
    `server/drivers/codex-background-text.ts` and its test, and
    `server/drivers/codex.ts` have no diff. Each cite of them holds.
  - `server/credential-env.ts`: one line added at `:113`. `:95-113` is
    `:95-114`. The lines before 113 hold (`:59-75`, `:69-75`, `:8`).
  - `server/bot-box/env.ts` (108 lines, `c241ac559c`): `:48-51` and `:50`
    hold. `:58-63` holds. From 65, +5. So `:73` (the prefix check) is
    `:78`.
  - `server/drivers/grok-build/driver.ts` (`4110a54ce2`, v0.1.200): from
    14, +2. From 187, +12. So `:157` is `:159`, and `:238` is `:250`.
  - `server/workspace-backup.ts`: edits in place only (`2f85adffac`,
    `706bcccac4`, `1f20d01e0c`). `:50` holds.

### Not verified

- Whether a person can hold the same value as a saved Vault secret and as
  a card value at the same time in practice. The code allows it.
- The masks of other places that do not use `scrubHeldSecrets` (for
  example the redaction of keys in `server/redact.ts`). This batch read
  only the held-secret chain.
