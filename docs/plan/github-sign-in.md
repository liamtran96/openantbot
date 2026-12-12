# Plan: GitHub sign-in

The proposals from the research file
[`../research/features/github-sign-in.md`](../research/features/github-sign-in.md)
(batch 9, reference commit `140172d88`, updated on 2026-12-01 to commit
`54a74441f`, the tag v0.1.190). Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195. Only what the range from `eb9059671`
changes was updated. Updated on 2026-12-06 to commit `68e42e6e61`, the
tag v0.1.198, only for the notes of the batches 20 to 22 (section "Update
to `68e42e6e61` (v0.1.198), batch 23"). Updated on 2026-12-08 to commit `551b3a887f`
(upstream main, after the release v0.1.199): the section "Update to
`551b3a887f` (v0.1.199 and after)" adds P1746, new facts for P479 and
P471, and the moved lines. Updated on 2026-12-12 to commit `3597bf62b6`
(the release v0.1.201): the section "Update to `3597bf62b6` (v0.1.200 and
v0.1.201)" adds no proposal, two new facts and the moved lines. The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 6, 9, 10 and 16.
- **State:** all open.
- **The main finding:** the server signs in to GitHub one time, with the
  device code of GitHub CLI or a pasted token, and keeps the token. The git
  of a bot gets the token in two ways. On This computer, a credential helper
  asks a loopback route, and that route gives the token to the bot's git.
  In the bot box, a broker relays git to GitHub and checks each push. The
  push guard refuses a push to the default branch, a delete and a moved
  tag. It does not find a force-push to another branch, and it does not
  check who made a branch (`server/github/git-credential.ts:1-6`, `:61`;
  `server/bot-box/git-push-guard.ts:5-7`, `:92-97`).

## Proposals

- **P471 (plan, step 16, `bot-engine`). GitHub sign-in is a part of step
  16.** It needs step 6 (`Secret`, the store), step 9 (the process runner,
  P61, P65, P68) and step 10 (the card row). The Team Cloud parts are out of
  scope (D10).
  - Why: follows the reference in the three sources and their order
    (`server/github/sign-in.ts:268-295`), the arguments of `gh auth login`
    and the private environment of gh (`server/github/gh-cli.ts:72-113`),
    the rule that only a 401 means "signed out"
    (`server/github/gh-output.ts:93`) with fixtures for each gh version, the
    constant device URL (`gh-output.ts:5`), and no `gh auth logout`.
  - Source: `server/index.ts:12034` (the composition).
- **P472 (decision, step 16, `bot-engine`). The git of a bot reaches GitHub
  only through a local broker with one push guard, and the token is where a
  bot cannot read it.**
  - **Problem in the reference:** on This computer no push rule applies, so
    a mistake of a bot can force-push or delete the default branch of the
    person. The helper secret is in the environment of the bot and in the
    arguments of `curl` (`server/github/git-env.ts:51`), so a shell or a
    transcript can show it. The route gives the token to the git of the bot
    (`git-credential.ts:61`), but the docs page says that the token "never
    reaches a bot" (`apps/docs/content/docs/connected-apps/github-sign-in.mdx:38`).
    The release problem: "A secret or an access right in the wrong place"
    (v0.1.19, v0.1.101, v0.1.181).
  - **The author chooses here.** A broker alone does not stop a bot that
    wants the token: the bot runs as the person and can read the data
    folder. The gh design of P471 keeps the token as plain text in
    `<data>/github/owner/config/hosts.yml`. To keep the token from a bot, it
    goes in the keychain (P19), and that is a difference from the
    `--insecure-storage` of the reference.
  - Source: `server/github/git-env.ts:49-52`; `git-credential.ts:58-61`;
    `server/bot-box/broker-github.ts:201-243`.
- **P473 (plan, step 16, needs P472). The guard refuses a force-push and
  each update of a branch that the bot did not make.**
  - **Problem in the reference:** a bot can write over a feature or release
    branch of a person (`git-push-guard.ts:5-7`, `:92-97`). The note of
    v0.1.181 says "never with a force-push". The release problem: "A secret
    or an access right in the wrong place" (v0.1.113, v0.1.178, v0.1.181).
  - Source: `git-push-guard.ts:92-97`; `broker-github.e2e.test.ts:182`
    (the only `--force` in the tests moves a tag).
- **P474 (plan, step 16, needs P472). The push scope comes from records
  that the server made, not from files that a bot can write.**
  - **Problem in the reference:** one `git ls-remote`, or a `.git/config`
    that the bot writes, permits a push to each repository that the token
    can read (`server/github/git-repos.ts:26-37`;
    `server/bot-box/broker-github.ts:190`). The release problem: "A secret
    or an access right in the wrong place" (v0.1.128, v0.1.178).
- **P475 (plan, step 6, extends P232 and P367). Write the new token before
  the old sign-in is removed, and never write a store that could not be
  read.**
  - **Problem in the reference:** a pasted token deletes the gh folder
    before the Vault write (`sign-in.ts:423-424`), so a failed write loses
    both. A Vault that cannot be read is empty, and the next GitHub save
    writes over all other saved logins (`server/vault-store.ts:224-232`,
    `:568-572`). The release problem: "A file written over after a failed
    read" (v0.1.103, v0.1.107, v0.1.151).
  - Update (v0.1.190): half wrong. The reference no longer writes over a
    Vault that it could not read. `write()` throws, so `setGithubToken`
    throws too (`server/vault-store.ts:262-267`, `:582-587`, commit
    `82cfc6526`). The part "never write a store that could not be read" now
    follows the reference. The order problem remains: `saveToken` still
    deletes the gh folder before the Vault write
    (`server/github/sign-in.ts:423-424`). On an unreadable Vault the write
    now always throws, so the person always loses the gh sign-in, and the
    route answers only a generic 500
    (`server/routes/github-sign-in.ts:57`). P997 below updates this
    proposal.
- **P476 (plan, step 16, with P65). The server stops the gh login at its own
  deadline and stops the process tree.**
  - **Problem in the reference:** the short gh calls have a limit and
    `SIGKILL` (`gh-cli.ts:138-139`), but the login process has none
    (`gh-cli.ts:166-167`). A late login ends only when a request reads the
    status, with `SIGTERM` only (`sign-in.ts:220-228`). A gh that lives
    after a restart can still sign in (`sign-in.ts:10-11`). The release
    problems: "A turn or a wait that does not end" (v0.1.15, v0.1.123,
    v0.1.153), and "State lost at a restart" (v0.1.74, v0.1.165).
- **P477 (plan, step 16). The person's own gh sign-in goes to the bots only
  after the person turns on a switch, which is off at first.**
  - **Problem in the reference:** with no sign-in of its own, the server
    takes the token of the person's own gh (`sign-in.ts:466-471`) and gives
    it to the git of each bot. The release problem: "The person's own engine
    config reaches the bots" (v0.1.104, v0.1.170, v0.1.175).
- **P478 (plan, step 9, with P61 and P68). gh starts through our one process
  runner.**
  - **Problem in the reference:** `gh-cli.ts:139` and `:167` do not use
    `resolveCliSpawn`, so a `gh.cmd` does not start on Windows
    (`server/env-path.ts:222-240`), and a cancel does not stop a process
    tree. The release problem: "Process control on Windows" (v0.1.109,
    v0.1.129, v0.1.140).
- **P479 (plan, step 10, extends P262). The card settles on the server when
  the sign-in ends.**
  - **Problem in the reference:** only a client that reads the card status
    settles it (`server/host/github-sign-in-cards.ts:126-136`). If the
    person signs in from Apps and does not open the chat, the parked work
    waits with no end. The MCP card has a server hook for this
    (`server/host/mcp-sign-in-cards.ts:275-282`). The release problem: "A
    turn or a wait that does not end" (v0.1.153).
- **P480 (plan, step 6, with P20). The token has the `Secret` type, so
  redaction does not depend on a list with a limit.**
  - **Problem in the reference:** redaction keeps at most 500 values,
    shared with the login passwords of bots, and drops the oldest
    (`server/vault-store.ts:593`, `:635-637`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.154).
- **P481 (plan, step 16). Each client request and each broker relay has a
  time limit.** The relay part needs P472.
  - **Problem in the reference:** a request that does not answer keeps all
    GitHub buttons disabled (`src/state/api.ts:46-50`;
    `src/lib/github-sign-in.ts:127`). The relay to GitHub has no limit
    (`broker-github.ts:183-198`, `:238-243`). The release problem: "A turn
    or a wait that does not end" (v0.1.15, v0.1.132).
- **P482 (plan, step 16). Show what a pasted token can do: its scopes, its
  repositories and its expiry.** A judgment call: no release problem. The
  reference checks only that `GET /user` gives 200 (`sign-in.ts:418`).
- **P483 (choice, step 16). Do we build the GitHub chat card?** A judgment
  call: no release problem. The reference has the card, but no code raises
  it (`server/github/sign-in-card.ts:12-14`;
  `server/host/github-sign-in-cards.test.ts:204-218`). If we build it, a
  typed result of our broker raises it, not a parse of the error text of
  git.

## Other notes

- `../research/features/acp-adapter.md:340-342` is wrong: the environment of
  an unboxed bot has a secret for a loopback helper, not the GitHub token.
  The research file of this feature has the correction (section 3.6).

## New proposals from the update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)" and the part "Leftover of batch 16: the Vault
refuses to write over an unreadable file". The main session gives these
proposals their P-numbers. Each line in this section is at `54a74441f`.

- **P997 (plan, step 6, with P475, P232 and P367). Open the secret store for
  write first, refuse with a typed error that names the file, and remove
  the old sign-in only after the new token is saved.** This updates P475.
  The save of a pasted token does these steps in this order:
  1. Open the secret store for a write. A store that could not load gives
     the typed refusal `SecretStoreUnreadable`, with the name of the file.
  2. Save the new token.
  3. Remove the gh folder of the old sign-in only after step 2 succeeds.
  The UI shows the refusal with a repair step ("restore the file or move it
  aside"), not a generic error.
  - **Problem in the reference:** a pasted token on a Vault that could not
    be read removes the working gh sign-in and stores nothing. The person
    sees only "GitHub sign-in did not work this time. Try again."
    `saveToken` deletes the gh folder (`server/github/sign-in.ts:423`)
    before `setGithubToken` (`:424`), and since `82cfc6526` that write
    always throws on an unreadable Vault
    (`server/vault-store.ts:262-267`). The route hides the cause
    (`server/routes/github-sign-in.ts:57`), so a new try gives the same
    error. The release problem: "A file written over after a failed read"
    (v0.1.103, v0.1.107, v0.1.151). The reference fixed the write over the
    file. It did not fix the loss of the other sign-in.
- **P1003 (plan, step 6, with P997). A delete on a store that could not load
  is a typed refusal, not a quiet skip.** Sign-out and "forget a member"
  ask the store to delete the token. A store that could not load gives
  `SecretStoreUnreadable`, and sign-out tells the person "the token could
  not be removed". Our product has one person (D10), so "forget a member"
  matters only if a team comes later.
  - **Problem in the reference:** on an unreadable Vault, sign-out reads
    the GitHub token as empty and skips the delete
    (`server/github/sign-in.ts:433`, `:445`,
    `server/vault-store.ts:577-579`). The pasted token stays in the file,
    and it is back after a repair. `forgetPerson` skips the delete of the
    token of a member who left, or throws when the member has secrets of
    their own (`server/vault-store.ts:464-469`). Inferred, not tested. The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.101, v0.1.181).
- **P1010 (plan, the skills step of P428). The import result reports the
  skills that it left out when it hit a limit.** The result has a field
  such as `left_out: { count_known, reason }`, and the UI shows "N skills
  came in. The import stopped at its limit." The skills plan of another
  worktree ([`skills.md`](skills.md)) may own this proposal. The main
  session gives it one number in both files.
  - **Problem in the reference:** a large skill import stops quietly. The
    walk stops at the cap of 100 or at the reserve of the budget
    (`server/skill-fetch.ts:354-355`), and the fetch loop stops when the
    budget ends (`:456`). The route answers `errors: []`
    (`server/routes/bot-skills.ts:107-112`). The person thinks that the
    whole collection came in, but some skills are missing. The test expects
    33 of 40 skills with no note (`server/skill-fetch.test.ts:380-389`).
    The release problem: "The same work done or delivered two times, or
    lost" (android-v1.2.0, v0.1.178, v0.1.186).
- **P1018 (plan, the skills step of P428, with P1010). GitHub's rate-limit
  answer ends the budget of the import, and the skills already fetched are
  kept.** The import reads GitHub's rate-limit headers. A rate-limit answer
  is a typed "budget ended" result. So the import keeps each skill that
  came in whole, and it reports the rest as left out (P1010).
  - **Problem in the reference:** the reference detects the rate limit
    (429, or 403 with `x-ratelimit-remaining: 0`) but makes it a
    `GitHubApiError` (`server/skill-fetch.ts:255-258`). The loop keeps the
    fetched skills only for an `ImportBudgetError`, so a rate-limit answer
    drops all skills already fetched (`:456-457`). The budget is 320 API
    requests (`:15`). GitHub allows 60 an hour with no sign-in (comment
    `:13`). So an anonymous import of a large collection can reach that
    limit. Inferred, not tested. Judgment call:
    no release of section 5 names this case. The closest problem is "The
    same work done or delivered two times, or lost".

## Update to `26a102f16` (v0.1.195)

From the section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/github-sign-in.md`](../research/features/github-sign-in.md).
No commit of the range from `eb9059671` to `26a102f16` changes the
sign-in, the git of a bot or the push guard. So this update has no new
proposal, and no proposal becomes wrong or not needed. Each line number
below is at `26a102f16`.

- **New fact for the environment of gh (the step list at the top).** The person's own gh
  now gets `GH_TELEMETRY: "false"`, as the server's own gh already did
  (`server/github/gh-cli.ts:103`, `:117`).
- **Lines that moved.**
  - `server/routes/bot-skills.ts:107-112` (at `54a74441f`, the same at
    `eb9059671`) is `:106-111`.
  - `server/github/gh-cli.ts:72-113` (at `140172d88`) and
    `server/env-path.ts:222-240` (at `140172d88`) were not mapped. In this
    range `server/github/gh-cli.ts` does not move, and a line of
    `server/env-path.ts` from 67 at `eb9059671` is 4 lower.

## Update to `68e42e6e61` (v0.1.198), batch 23

From the section "Changes up to `68e42e6e61` (v0.1.198), batch 23" of
[`../research/features/github-sign-in.md`](../research/features/github-sign-in.md).
No commit of the range from `26a102f16` to `68e42e6e61` changes the
sign-in, the git of a bot or the push guard. So this update has no new
proposal, and no proposal becomes wrong or not needed. Each line number
below is at `68e42e6e61`.

- **New fact for P480.** Since `6a5d8a1370` (v0.1.198) the Vault masks a
  saved login only in the text of the bots that may use it. The GitHub
  token does not change rule: each token of each audience is masked in the
  text of every bot (`server/vault-store.ts:595`), and a token that the
  sign-in gives out is held for all bots (`server/vault-store.ts:655`,
  `server/index.ts:12002`). The cap of 500 held values stays
  (`server/vault-store.ts:616`, `:670`).
- **Lines that moved.**
  - P475: `server/vault-store.ts:262-267` is `:263-268`, and `:582-587` is
    `:583-588`.
  - P480: `server/vault-store.ts:593` (the cap) is `:616`, and `:635-637`
    (the removal of the oldest value) is `:670`.
  - P997: `server/vault-store.ts:262-267` is `:263-268`.
  - P1003: `server/vault-store.ts:577-579` is `:578-580`, and `:464-469`
    is `:465-470`.
  - P1010: `server/routes/bot-skills.ts:106-111` (at `26a102f16`) is
    `:107-112`.
  - P471: the composition `server/index.ts:12034` is `:12002`.
  - P478: the `.cmd` rule of `server/env-path.ts:222-240` (at
    `140172d88`) is at `:238-241` and `:449`.
- **Correction of the update to `26a102f16`.** The research file said
  that `server/env-path.ts` drops two install folders of removed engines.
  One of those engines came back in v0.1.196 (`9364a21d41`), and its folder
  is in both lists again (`server/env-path.ts:32`, `:63`). The plan does
  not depend on this fact.

## Update to `551b3a887f` (v0.1.199 and after)

From the section "Changes up to `551b3a887f` (v0.1.199 and after)" of
[`../research/features/github-sign-in.md`](../research/features/github-sign-in.md).
No commit of the range from `741b0e8684` to `551b3a887f` changes the
sign-in, the git of a bot or the push guard. Each line number below is at
`551b3a887f`. The label P1746 is temporary. The main session gives the
P-number.

### New proposal

- **P1746 (plan, step 10, with P479). A question that waits on a connection
  names the connection by a typed id, and only that connection settles
  it.** An automation question that needs GitHub stores the kind of
  connection it waits on: the git sign-in of the server, or the GitHub app
  of a connector service. The end of that sign-in settles it. Words in the
  text of the question settle nothing.
  - Kind: better than the reference. A judgment call: no release of
    `changelog.md` section 5 names this case.
  - **Problem in the reference:** the settle of automation questions
    matches the label and the slug of each curated app as whole words in
    the text of the question (`server/host/connect-card-settle.ts:47-48`,
    `:52-83`). GitHub is a curated app of the connector service
    (`server/composio.ts:939`, `:1000`; wired at `server/index.ts:11435`).
    So a question that says "GitHub" closes when the person connects the
    GitHub app of the connector service, even when the bot needs the git
    sign-in of the server. The git sign-in never calls the settle, so a
    question that it answers stays open. Derived from the code, not
    tested. The closest theme is "A turn or a wait that does not end".
  - Why: our rule for a delegated turn builds its text from stored data.
    The same rule for a wait: the store holds what the wait needs, and a
    typed event ends it.
  - Changes: the card row of step 10 (P135, P262) gets the kind of
    connection. It adds to P479 and to the plan of
    [`automations.md`](automations.md), which owns the settle of
    automation questions.

### New facts for proposals that exist

- **P479** (the card settles on the server when the sign-in ends): the
  reference now has a general settle on the server for the cards of the
  connector service, and for automation questions
  (`server/host/connect-card-settle.ts:27`, `:52`). It skips the GitHub
  sign-in card, because its slug `github-sign-in` is not an app slug
  (`:36`). So the gap of P479 stays: no code of the server settles the
  GitHub card when the sign-in ends.
- **P471** (the composition): `server/index.ts:12002` is `:12001`.

### Lines that moved

- P471: the composition `server/index.ts:12002` (at `68e42e6e61`) is
  `:12001`.
- P479: `server/host/connect-card-settle.ts:26` (at `140172d88`) is `:36`.
- The parked work that the card answers: `connectionUpdateText` is at
  `server/index.ts:1896-1897`, the connector branch of
  `reconcileParkedNode` at `:1931-1937`, and `maybeResumeConnectors` at
  `:11304-11313`.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

From the section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" of
[`../research/features/github-sign-in.md`](../research/features/github-sign-in.md).
No commit of the range from `551b3a887f` to `3597bf62b6` changes the
sign-in, the git of a bot or the push guard. The check: `git log
--no-merges --full-history 551b3a887f..3597bf62b6` on `server/github/`,
`server/routes/github-sign-in.ts`, `server/vault-store.ts` and
`server/host/connect-card-settle.ts` gives no commit. Each line number
below is at `3597bf62b6`. This update adds no proposal.

### New facts for proposals that exist

- **The engine sandbox** (the token rule for a spawn): `c241ac559c` adds a
  key that passes only into the spawn of its own engine
  (`BOX_ENV_OWN_ENGINE_ONLY`, `server/bot-box/env.ts`). `GH_TOKEN` and
  `GITHUB_TOKEN` of the server are still not on the allow-list. Our rule
  that a spawn gets only the keys that its driver names is the same idea.
- **The skill import:** it now takes a pasted `skills add` command line
  (`server/skill-fetch.ts:194`, `6edbee7519`). The token of the import is
  still `skillImportToken` (`:31`), with no change.

### Lines that moved

- P471: the composition `server/index.ts:12001` is `:11982`.
- P479 and P1746: the curated apps of the settle, `server/index.ts:11435`,
  are at `:11415`. `server/host/connect-card-settle.ts` has no change.
- The parked work that the card answers: `connectionUpdateText` is at
  `server/index.ts:1900-1901`, the connector branch of
  `reconcileParkedNode` at `:1936-1942`, and `maybeResumeConnectors` at
  `:11284-11293`.
- The client routes of the sign-in: `server/request-auth.ts:607-609`.
