# Plan: Bitwarden in the Vault

The proposals from the research file
[`../research/features/vault-bitwarden.md`](../research/features/vault-bitwarden.md)
(batch 11, reference commit `42f86aefd`). Updated on 2026-12-11 (batch 26)
to commit `3597bf62b6`, the tag v0.1.201: the part "Update to
`3597bf62b6` (v0.1.200 and v0.1.201)" at the end, with P1851 to P1853.
Updated on 2026-12-09 (batch 25)
to commit `551b3a887f`, after the tag v0.1.199: the part "Update to
`551b3a887f` (v0.1.199 and after)" at the end. Updated on 2026-12-07 (batch 24)
to commit `741b0e8684`, after v0.1.198 with no tag: the part "Update to
`741b0e8684` (after v0.1.198)" at the end. Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195. Only what the range from `eb9059671` changes
was updated. The steps, the pull requests and
the order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** none yet. A linked password manager needs the Vault of the
  write-only secrets (step 6, P19 and P20), the store (step 8), the process
  code of step 9 and the MCP keys of step 16. It can come in a new step
  after step 16. P564 goes to step 6, P565 to step 8, and P562 to step 9.
- **State:** all open. Decide P574 and P573 first. P574 is the license
  border of `AGENTS.md`, and P573 puts the I/O outside `bot-core`, as
  `AGENTS.md` says.
- **The main finding:** the reference links two Bitwarden products. The
  vault provider runs the `bw` tool (GPL-3.0) as a child process from a
  pinned download. The Secrets Manager provider speaks the public HTTP API
  with its own client. No Bitwarden code is in the reference
  (`server/host/bitwarden-cli.ts:1-5`,
  `server/host/bitwarden-secrets-api.ts:1-2`). Every item of both providers
  is for every bot (`server/host/bitwarden-vault.ts:3-4`,
  `server/host/bitwarden-secrets.ts:3-4`). A `bw://` reference gives a bot a
  website password and its one-time code
  (`server/host/bitwarden-vault.ts:142-147`, `:360`).

## Proposals

- **P559 (plan, later). One rule for the reach of a
  reference, the same for each manager.** A reference reaches only a secret
  field. A Login's password, username and one-time code go only to
  `fill_login`, never to a bot by reference. A `bws://` reference to a
  login secret is refused. One test runs over each provider.
  - **Problem in the reference:** a bot gets a website password and its
    current one-time code as a value with `bw://GitHub/password` or
    `bw://GitHub/totp` (`server/host/bitwarden-vault.ts:142-147`, `:360`,
    `server/cloud-team-bitwarden.e2e.test.ts:82`,
    `server/host/bitwarden-vault.test.ts:67`, `:70`). The bot can then use
    them outside the login fill. The same reference for 1Password does
    not give the value. The server makes a card (status 201), and a Login's
    password never reaches the bot
    (`server/cloud-team-onepassword.e2e.test.ts:76`, `:84-86`). The team
    doc says "The same rules" (`docs/team-cloud.md:97`, `:100`). A
    `bws://` reference reads the password of a login secret with no site
    check and no username check (`server/host/bitwarden-secrets.ts:237-240`,
    `:252-255`). The read of a login item does these checks (`:249`). The
    release problem: "A secret or an access right in the wrong place"
    ("Automations stay within the accounts each bot may use.", v0.1.178.
    "each bot reaches only its own AI account's sign-in", v0.1.181).
  - Where: `bot-core::vault`, the lookup.
- **P560 (plan, later). Bot grants for the items of each manager.** An item
  of a linked manager has a list of bots, as each Vault item has.
  - **Problem in the reference:** every Bitwarden and Secrets Manager item
    is for every bot, and the UI has no bot choice for these items
    (`server/host/bitwarden-vault.ts:3-4`, `:335`, `:344`,
    `server/host/bitwarden-secrets.ts:3-4`, `:217`, `:227`,
    `src/components/VaultSettings.tsx:218-221`). 1Password has grants for
    each vault and each item (`server/bot-logins.ts:195-210`). The release
    problem: "A secret or an access right in the wrong place" (v0.1.178,
    v0.1.181).
  - Options for the default of a new connection:
    - a. All bots, as the reference does.
    - b. No bots. The person adds each bot.
  - In both options, the own bot of a team member is never in a team grant
    by default.
  - Where: `bot-core::vault` and `bot-desktop`.
- **P561 (plan, later, before step 16 uses linked MCP keys). Ask only the
  manager that holds the secret. Turn start never waits for a manager.** A
  lookup by name uses the cached lists and refreshes only the manager that
  matched, with its own deadline. A manager that failed is held down for a
  period. Turn start uses the last value and refreshes in the background,
  or mounts the MCP server as "key not ready".
  - **Problem in the reference:** `fresh()` waits for all managers with
    `Promise.all` (`server/bot-logins.ts:101-103`). A tool call, a login
    fill and turn start wait for it (`server/bot-logins.ts:107`, `:141`,
    `server/index.ts:7784`, `:9674`,
    `server/host/mcp-servers-host.ts:205-211`,
    `server/vault/mcp-keys.ts:122-127`). Thus a slow Bitwarden holds a
    1Password secret and a turn for minutes. A failed refresh has no
    hold-down, so each call tries again
    (`server/host/bitwarden-vault.ts:207`, `:252`, `:258-259`). The release
    problem: "One slow or stuck part blocks all the others" (v0.1.114,
    v0.1.153, v0.1.177, v0.1.178).
  - Where: `bot-core::vault`.
- **P562 (plan, step 9). A CLI runner with one deadline and a typed
  result.** One deadline covers the install, the unlock and the read. A
  call to a tool that is still in download fails at once with a typed "not
  ready" refusal. A time-out kills the process group, and a hard kill comes
  after a short grace. The result tells a time-out, an output overflow and
  an outside kill apart. Calls on one settings folder run one at a time.
  The secrets are a separate typed field, so they cannot go into the
  argument list.
  - **Problem in the reference:** the first call waits for the download (10
    minutes) before its 60 s start (`server/host/bitwarden-cli.ts:27`,
    `:105`). One unlock can make 6 calls of 60 s, one after the other
    (`server/host/bitwarden-vault.ts:275-293`). Each kill counts as a
    time-out (`server/host/bitwarden-cli.ts:117`). The release problems:
    "One slow or stuck part blocks all the others" (v0.1.114) and "A turn
    or a wait that does not end" ("A stuck engine stops in minutes, not
    15.", v0.1.132).
  - Where: the I/O crate of P573, with the process code of step 9 (P41,
    P68).
- **P563 (plan, step 9). Read the answers of `bw` by exit code and JSON,
  and keep recorded answers for each pinned version.** A test plays the
  recorded answers of the pinned version. A change of the pin needs new
  recordings.
  - **Problem in the reference:** the error mapping reads the English text
    of `bw` (`server/host/bitwarden-vault.ts:72-85`), and the fake copies
    those texts (`server/testing/fake-bw.ts:28-65`). A new wording becomes
    "could not be read", and no test fails. The release problem: "Sign-in
    to an engine, and engine CLIs that change" ("failed on Codex 0.160",
    v0.1.101).
  - Where: the I/O crate of P573.
- **P564 (plan, step 6). One rule for the life of a read value.** A read
  value has a type that gives its kind (password, code, other) and its time
  to live. The masking uses the kind. The MCP cache keeps a value for a
  stated time, and the provider documentation says so.
  - **Problem in the reference:** a one-time code that `bw://x/totp` reads
    is held as a "password" for the life of the process
    (`server/index.ts:744`). A value of less than 4 characters is never
    masked, and the set of 500 values drops the oldest value
    (`server/vault-store.ts:591-593`, `:635-636`). The MCP cache keeps a
    value for 15 minutes, but the providers say that a value is "never
    kept" (`server/vault/mcp-keys.ts:16`, `:51`, `:61`,
    `server/host/bitwarden-vault.ts:2`). The release problem: "A secret or
    an access right in the wrong place" (masking, v0.1.154).
  - Where: `bot-core`, with the redaction of step 6.
- **P565 (plan, step 8). A linked id that a reference reached stays after a
  restart.** The stored MCP pointer row keeps the provider and the item id,
  not only a hash.
  - **Problem in the reference:** the map `referenced` is in memory only
    and has no limit (`server/bot-logins.ts:69`, `:147`). After a restart,
    an MCP server with such a pointer reports "its key is no longer in the
    Vault", but the item is still in Bitwarden
    (`server/vault/mcp-keys.ts:45`, `:57-58`). The release problem: "State
    lost at a restart or a crash" (v0.1.24, v0.1.165).
  - Where: `bot-core::vault`, with the store of step 8.
- **P566 (plan). A bounded Secrets Manager list.** Set a maximum size for
  the answer. Skip and count an entry that does not decrypt. Give the full
  refresh one deadline. Read a value only when a bot uses it, and do not
  decrypt 1000 values to read their notes.
  - **Problem in the reference:** the list has no paging and no size
    limit, and one bad name fails the full list
    (`server/host/bitwarden-secrets-api.ts:82`, `:112-118`). A refresh of
    more than 1000 secrets makes 12 or more requests, one after the other,
    with no total deadline (`:123`, `:130-134`). The release problem: "One
    slow or stuck part blocks all the others" (an address "is left out of
    turns and named once, instead of slowing every turn", v0.1.178).
  - Judgment call for the notes part: no release names it
    (`server/host/bitwarden-secrets.ts:165-166`).
  - Where: the I/O crate of P573.
- **P567 (plan, `bot-desktop`). The connect form has a time limit and
  stage text.** The form shows "Downloading the tool", then "Checking the
  account". A connect that goes past the limit shows a fixed error, and the
  person can try again.
  - **Problem in the reference:** the client sets no time limit. Only a
    spinner shows while the server downloads about 40 MB and checks the
    account (`src/lib/logins.ts:29-51`,
    `src/components/BitwardenConnection.tsx:70`). The release problem: "A
    turn or a wait that does not end" ("waits forever on 'Reserving your
    machine'", v0.1.123).
- **P568 (plan). Only fixed text leaves the server.** An error that goes to
  a bot or to the window is a fixed text for its class, never the message
  of a wrapped error.
  - Judgment call: no release problem is proven here. The research did not
    verify that the message can hold output of the tool.
  - Reason: `load` keeps the message of any other error
    (`server/host/bitwarden-vault.ts:256`). The route and the tool answer
    send it on (`server/routes/logins.ts:182`,
    `server/host/secret-cards.ts:642`). The admin report already uses only
    fixed classes (`server/cloud-team-admin.ts:34-36`).
- **P569 (plan). The item names from a manager are untrusted text.** Remove
  the bidi marks, keep the caps of 80 and 40 characters, and say in the
  prompt that they are names, not instructions.
  - Judgment call: no release names it.
  - Reason: a Bitwarden item name is text from the outside account. It
    goes into the prompt with less cleaning than the own text of the person
    (`server/system-prompt.ts:18-28`, `:173`, `:237`).
- **P570 (plan). A name collision is a typed "ambiguous" refusal.** The
  same rule for names and references, with the ids of the candidates.
  - Judgment call: no release names it.
  - Reason: two items with the same `bw://` name read nothing, and the bot
    gets no reason (`server/host/bitwarden-vault.ts:358`). Two listed
    secrets with the same name key read the first one, in provider order,
    with no warning (`server/vault/providers.ts:68-71`,
    `server/bot-logins.ts:78`).
- **P571 (plan). One list of provider kinds for the admin report and for
  the member-denied test.** A new provider then fails the test until
  somebody adds it.
  - Judgment call: no release names it.
  - Reason: Secrets Manager has no row in the admin report
    (`server/host/team-vault-report.ts:26-33`,
    `server/cloud-team-admin.ts:37-40`). The member test of Bitwarden does
    not check `GET /api/logins`, but the 1Password test checks it
    (`server/cloud-team-bitwarden.e2e.test.ts:95-98`,
    `server/cloud-team-onepassword.e2e.test.ts:98`).
- **P572 (plan). Check the installed tool, and remove old versions.** Keep
  the SHA-256 next to the tool, and check it before the first start in a
  run. Delete the folders of older versions after an install. Put the
  settings folder of the tool in the cache class.
  - Judgment call: no release names it.
  - Reason: any file at the install path runs
    (`server/host/bitwarden-cli.ts:57-58`). Old versions stay, about 40 MB
    each (`server/host/bitwarden-cli.ts:20-24`). The storage report calls
    the folder "precious", but a new sign-in makes it again
    (`server/perf/disk-categories.ts:187`).
- **P573 (choice, decide first). Where the provider code goes.** The
  `VaultProvider` trait, the lookup, the grants and the prompt text go in
  `bot-core::vault`. The `bw` runner, the download and the Secrets Manager
  client do I/O, so they go in a different crate. `bot-cli` connects them.
  - This follows the reference: the providers are separate modules behind
    one interface (`server/vault/providers.ts:16-30`). `AGENTS.md` says
    that `bot-core` does no I/O beyond its store.
  - Options for the I/O crate:
    - a. `bot-engine`. It has the child-process code of step 9 and the HTTP
      code of step 5.
    - b. A new crate, when the boundary is proven (D4).
- **P574 (decision, decide first). The license border of Bitwarden.**
  Follow the reference. We never link a Bitwarden SDK or crate. We run `bw`
  (GPL-3.0) only as a separate process from a pinned download. We speak the
  public HTTP API of Secrets Manager with our own client, because its SDK
  and the `bws` tool are under the Bitwarden SDK License. A `cargo deny`
  rule and a test over `Cargo.lock` keep this border.
  - Source: `server/host/bitwarden-cli.ts:1-5`,
    `server/host/bitwarden-secrets-api.ts:1-2`,
    `scripts/testing/no-bitwarden-dependency.test.ts:1-23`.
  - This answers the license rule of `AGENTS.md`. It goes in
    `docs/decisions.md` as the next free decision number. It also corrects
    `docs/comparison.md:183`, which says "No crate checked".
- **P575 (plan, `bot-desktop`). Small changes to the UI.** Judgment calls:
  no release names them.
  - Clear the typed secrets after each answer, and keep the server and the
    id. The reference keeps them after a failure
    (`src/components/BitwardenConnection.tsx:36-37`).
  - One map from provider to label, with a neutral fallback. The reference
    labels an unknown provider "From 1Password"
    (`src/components/VaultSettings.tsx:30`).
  - Ask before Disconnect, as Delete does
    (`src/components/BitwardenConnection.tsx:58-59`,
    `src/components/VaultSettings.tsx:118-119`).
  - One connect component that a description of the provider drives. The
    reference has two near copies (`src/components/BitwardenConnection.tsx`,
    `src/components/BitwardenSecretsConnection.tsx`) and the 1Password form
    (`src/components/VaultSettings.tsx:400-467`).
  - Refuse a self-hosted address that is not `https` in the form, and give
    the reason. The form has only `type="url"`
    (`src/components/BitwardenConnection.tsx:84`).

## New facts for open proposals

- **P19 (the keychain):** the reference keeps the Bitwarden master password
  and the API key in the Vault file, and the key of that file in a file
  next to it (`server/vault-store.ts:19`, `:76`, `:206-217`). A person who
  reads both files gets the full account. An option for us: offer the
  machine-account token first, which Bitwarden limits to chosen projects,
  and keep a master password only in the keychain.
- **P22, P232 and P367 (no write after a failed read):** at `42f86aefd`
  the Vault store had the same problem (`server/vault-store.ts:228-233`,
  `:518-521`). The Bitwarden trap: after the failed read, the vault
  provider shows "not connected" with no error
  (`server/host/bitwarden-vault.ts:184-186`), and a reconnect erased the
  rest of the Vault. After v0.1.187 the store refuses the write, and the
  reconnect fails with 400 (changed after v0.1.187, see "Update to
  `fa1a92378`" below).
- **P20 and P480 (the `Secret` type):** the access token, the seed, the
  bearer, the organization key, the master password and the session key
  need it (`server/host/bitwarden-secrets-api.ts:11`, `:93`,
  `server/host/bitwarden-vault.ts:164`).
- **P40 (a key only in the environment of the child):** the `bw` runner is
  a model for it. It builds the environment from nothing, and a fake
  records each secret in an argument (`server/host/bitwarden-cli.ts:109-112`,
  `server/testing/fake-bw.ts:25`).

## Update to `fa1a92378` (after v0.1.187)

From the section "Changes up to `fa1a92378` (after v0.1.187)" of
[`../research/features/vault-bitwarden.md`](../research/features/vault-bitwarden.md).
Four commits after the tag v0.1.187 change this feature: `b0862bccf`,
`ea748dc1c`, `82cfc6526` and `62da583f1`. Each line in this section is at
`fa1a92378`. The proposals have the temporary numbers P973, P974, ... The
main session gives the P-numbers.

The feature has no step of [`README.md`](README.md) yet. "Step" below
names the step that the proposal changes, or the new step after step 16
that the header of this file names.

### New proposals

- **P973 (plan, the new step after step 16). Choose how a login with no web
  address is used.** A Bitwarden login with a password and no `http` or
  `https` address cannot be filled on a site. This changes the rule of
  P559, which gives a Login's password only to `fill_login`.
  - **Problem in the reference:** after `b0862bccf` such a login is listed
    as a secret. Its name is in the bot prompt, and `request_credential`
    gives its password to any bot by name, with no card
    (`server/host/bitwarden-vault.ts:140-145`, `:254-260`, `:348`,
    `:363-367`, `server/bot-logins.ts:128-131`, test
    `server/host/bitwarden-vault.test.ts:49-70`). An Android app login or
    a door code with no address is an example in the test. The release
    problem: "A secret or an access right in the wrong place" (v0.1.178,
    v0.1.181), the same as P559.
  - Options:
    - a. Follow the reference. List it as a secret, and give its password
      by name. This is an exception to P559.
    - b. List it with its name as "a login with no site". Give nothing
      until a person makes it a secret for chosen bots (the grant of
      P560).
    - c. Do not list it. This is the reference before `b0862bccf` for a
      login with no custom field: a vault of such logins showed 0 items
      (test title "never a bare 0", `:49`). A login with a custom field was
      already listed by its main field (test `:19-20`, `:46`).
  - Take from the reference in each option: the status count counts each
    listed item (`server/host/bitwarden-vault.ts:196`).
  - Where: `bot-core::vault`, the lookup.
- **P974 (plan, the new step after step 16). Follow the reference: a
  bare-name read reads only the field that the list named.** When that
  field is gone or empty since the list, the read is a typed "gone"
  refusal, and the item is not marked used. The read never falls back to
  the login password.
  - Source: `server/host/bitwarden-vault.ts:142`, test
    `server/host/bitwarden-vault.test.ts:106-121`,
    `server/vault/providers.ts:82-87` (the text "<name> is no longer in
    <label>, or has no value there.").
  - The refusal is typed because `AGENTS.md` says that the runtime returns
    typed refusals. The reference throws an `Error`.
  - Fact for the tests: the list can be up to 10 minutes old
    (`server/host/bitwarden-vault.ts:16`, `:214`). The comment of the
    reference test says "once a minute" (`:107-108` of the test). That is
    the `bw sync` time (`:18`), which does not change the list.
  - Where: `bot-core::vault`, the lookup.
- **P975 (plan, step 6, with the failed-read rule of P22). Show the
  unreadable Vault, and refuse with a type.** When the Vault file cannot be
  opened, the store keeps a typed state with the name of the file. The
  Vault page and each provider row show that state and how to repair it.
  A save returns a typed refusal. A connect checks the store before it
  runs the `bw` sign-in.
  - **Problem in the reference:** after v0.1.187 the store refuses each
    write while a file cannot be opened (`server/vault-store.ts:262-267`).
    The overwrite is gone. But the person still cannot see the cause:
    1. The vault provider shows "not connected" with no error
       (`server/host/bitwarden-vault.ts:191-193`). Only the server log has
       the warning, one time for each process (`server/vault-store.ts:194`,
       `:234-235`).
    2. A reconnect runs the full sign-in, unlock, sync and list first
       (`server/bot-logins.ts:224`, `server/host/bitwarden-vault.ts:241-244`).
       Then the save fails with 400 (`server/bot-logins.ts:225`,
       `server/routes/logins.ts:181-182`). The tool stays signed in to the
       new account. The memory of the provider keeps the list and the
       e-mail of the new account (`server/host/bitwarden-vault.ts:262-265`,
       `:307`). When the key is put back with no restart, the old account
       can show the names of the new account for up to 10 minutes
       (`:16`, `:214`). This is read from the code, not from a test.
    3. A disconnect clears the stored credentials first, and that throws
       (`server/bot-logins.ts:230`). The tool is not signed out, and the
       answer is 500 (`server/routes/logins.ts:177`,
       `server/index.ts:14977-14982`).
    The release problem: "A file written over after a failed read"
    (v0.1.103, v0.1.151). The reference fixed the overwrite. The part that
    a person sees is a judgment call: no release names it.
  - Options for a disconnect while the Vault is unreadable:
    - a. Refuse with the typed reason, and change nothing.
    - b. Sign the tool out and drop the session in memory. Keep the file.
  - Where: `bot-core::vault` (the store and the refusal), `bot-desktop`
    (the Vault page).
- **P976 (plan, step 6). Do not read the unreadable file again on each
  call.** Keep the failed state until the Vault file or its key changes
  (size and modified time), or until a person asks to try again.
  - Judgment call: no release names it.
  - Reason: a failed read is not cached (`server/vault-store.ts:241-242`).
    Masking reads the store on each scrub (`:589-590`, `:655-657`). So
    while the file stays unreadable, each scrub reads and decrypts the
    file again. The cost was not measured. The reference does this so
    that a key put back works with no restart (`:241` comment, test
    `server/vault-store.test.ts:88-91`). The option of P976 keeps that.
  - Where: `bot-core::vault`, with the redaction of step 6.

### New facts for the proposals that exist

- **P559:** a bare name now reaches a Login's password too, for a login
  with no web address and no custom field (P973). Before `b0862bccf`, only
  a `bw://` reference reached the password of such a login.
- **P560:** the logins with no web address are also for every bot
  (`server/host/bitwarden-vault.ts:348`).
- **P570:** a name and a reference now give two answers for one shared
  name. The bare name "Deploy" reads the password of the first of two
  logins, but `bw://Deploy/password` reads nothing (test
  `server/host/bitwarden-vault.test.ts:99-102`,
  `server/host/bitwarden-vault.ts:377`).
- **P22, P232 and P367:** the reference now does what P22 asks for the
  write: no write after a failed read (`82cfc6526`, `62da583f1`,
  `server/vault-store.ts:262-267`). So for the Vault store, our rule
  follows the reference. P975 and P976 are what can still be better. The
  email store of the reference still has the old pattern: a failed read
  is cached as empty, and the next write replaces the file
  (`server/email/store.ts:80-105`).
- **Lines that moved** (from `42f86aefd` to `fa1a92378`), for the
  citations of this file:
  - `server/host/bitwarden-vault.ts`: `:142-147` is now `:147-152`, `:184-186`
    is `:191-193`, `:207` is `:214`, `:252` is `:265`, `:256` is `:269`,
    `:258-259` is `:271-272`, `:275-293` is `:288-306`, `:335` and `:344`
    are `:348` and `:357`, `:358` is `:377` and `:360` is `:379`.
  - `server/vault-store.ts`: `:206-217` is now `:208-219`, `:228-233` is
    `:231-237`, `:518-521` is `:532-535`, `:591-593` is `:605-607` and
    `:635-636` is `:649-650`.

## Update to `54a74441f` (v0.1.190)

From the section "Changes up to `54a74441f` (v0.1.190)" of
[`../research/features/vault-bitwarden.md`](../research/features/vault-bitwarden.md).
It reads the commits from `fa1a92378` to `54a74441f` (2026-12-01, the tag
v0.1.190). `fa1a92378` had no tag; it and the commits after it are first in
the tag v0.1.190, because v0.1.188 and v0.1.189 have no tag. No commit of
the range changes this feature. So this update has no new proposal, and no
proposal becomes wrong or not needed.

- **Lines that moved** (to `54a74441f`), for the citations of this file:
  - `server/index.ts:14977-14982` (P975, at `fa1a92378`) is now
    `:14935-14940`.
  - `server/index.ts:744` (at `42f86aefd`) is now `:746`. `:7784` and
    `:9674` are now `:7778` and `:9653`.
  - `server/host/mcp-servers-host.ts` and `server/system-prompt.ts`: not
    checked at `54a74441f` (no commit of this update covers them).

## Update to `26a102f16` (v0.1.195)

From the section "Changes up to `26a102f16` (v0.1.195)" of
[`../research/features/vault-bitwarden.md`](../research/features/vault-bitwarden.md).
It reads the range from `eb9059671` to `26a102f16` (2026-12-05, the tag
v0.1.195). No backend file of Bitwarden changes. One commit (`eb04a1f6c`)
adds a key check for 1Password. The new proposal is P1502. The main session
gives the P-number. No proposal becomes wrong or not needed. Each line
number below is at `26a102f16`.

- **P1502 (plan, the provider trait of P573). Each linked manager has a
  check that keeps nothing, with typed problems.** Follow the reference.
  The provider trait has a `check(credentials)` call that connects, lists
  what the credentials reach and keeps nothing. Its refusal is one of a
  fixed set of problem kinds, so the window words it in the person's
  language. A shape check (empty, wrong kind, incomplete) runs before any
  call to the manager. Better: the save runs the same check and refuses
  credentials that reach nothing.
  - **Problem in the reference:** the 1Password check route refuses a key
    that reads no vault (`server/routes/logins.ts:174-175`), but the save
    route skips `reach` and saves such a key (`:173`, derived, not run).
    This is a judgment call: no release problem of section 5 names it.
  - Why: follows the reference for the check and the codes. The save
    check is better than the reference, because a window that skips the
    check cannot save a key that reaches nothing.
  - Source: `server/routes/logins.ts:167-180`; `server/onepassword.ts:199`,
    `:228-232`, `:312-319`; `shared/logins.ts:73-83`.

**Lines that moved.** At `26a102f16`:

- `server/routes/logins.ts:182` (P568, at `42f86aefd`): not
  mapped, because the gap from `42f86aefd` to `238f2c67e` is not read.
  The citations at `fa1a92378` move as the table of the research file
  says, for example `:177` is `:187` and `:181-182` (P975) is `:191-192`.
- `server/bot-logins.ts`: a line from 189 at `eb9059671` is 1 higher, for
  example `:224` is `:225` and `:230` is `:231`. A line up to 188 does not
  move.
- `server/cloud-team-admin.ts:34-36` and `:37-40` do not move in this
  range.

## Update to `68e42e6e61` (v0.1.198)

The research file has the changes in its section "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference below is at
`68e42e6e61` (the tag v0.1.198). The agent numbered the proposals of this
update P1620 to P1625. The main session gives the P-numbers. P1620 is in
[`file-modes-atomic-writes-redaction.md`](file-modes-atomic-writes-redaction.md).
P1623 and P1624 are for the day the bot browser comes into the plan. It is
"not planned" now.

### New proposals

- **P1621 (with P1620). A text that one bot writes and another bot reads is
  masked for both bots.**
  - Kind: better than the reference. The theme is "A secret or an access
    right in the wrong place" of section 5 of `changelog.md`, but no
    release names this case. It is a judgment call, so the author can keep
    the reference.
  - **Problem in the reference:** the result of a hand-off goes into the
    thread of the parent bot masked only for the child bot
    (`server/index.ts:3922`). A managing bot that lists the triggers of
    another bot gets the run output masked for the target bot
    (`server/app-trigger-host.ts:189-193`). So when the parent may use a
    login and the child may not, the parent reads the password of that
    login as written. The rule of the reference says that a bot sees the
    values that it may use only as `••••••`.
  - What: a text that crosses from one bot to another (a hand-off result,
    a room line, a listing of the records of another bot) is masked with
    the union of the values of the writer and of the reader.
- **P1622 (with linked managers). A held value from a linked manager keeps
  the id of its item, and the mask reads the bots of the item at each
  scrub.**
  - Kind: better than the reference. A judgment call: no release problem.
  - **Problem in the reference:** a held value keeps the bots of the
    moment when it was held, for the life of the process
    (`server/vault-store.ts:665-672`). For a saved local login this does
    no harm: its stored password is also in `secretValuesFor` with the
    current `bots` (`:596`). But a value read from 1Password or Bitwarden
    is held only with the bots of the item at the time of the read
    (`server/bot-logins.ts:146`, `:155`, `:162`). When the person then
    gives the item to one more bot, that bot sees the value as written
    until the next read. This is derived from the code.
  - What: the held value stores the id of the item. The mask reads the
    current bots of the item, as it does for the saved logins
    (`server/vault-store.ts:596`).
- **P1623 (when the bot browser comes into the plan). A secret goes into an
  embedded frame only on the origin of the top page or on a saved sign-in
  host.**
  - Kind: better than the reference. The theme is "A secret or an access
    right in the wrong place" (v0.1.113, "Web pages no longer get owner
    access"), but no release names this case. A judgment call.
  - **Problem in the reference:** a login that is not kept to its exact
    hosts fills a frame on any host of its registrable site
    (`server/login-fill.ts:620`, `shared/logins.ts:176-179`). So a frame
    on another subdomain of the site, for example a subdomain with content
    of users, can get the password when the top page embeds it.
  - What: the frame rule needs the origin of the frame to equal the origin
    of the top page, or a host of `hosts` of the login. Keep the other
    rules of the reference: each ancestor matches, no opaque origin, the
    document stays bound (`server/login-fill.ts:567-568`,
    `server/browser/login-frames.ts:53-58`).
- **P1624 (when the bot browser comes into the plan). A clear of a frame
  that cannot run ends with a reload of the frame, not with a hold by
  URL.**
  - Kind: better than the reference. A judgment call. The theme is "A
    secret or an access right in the wrong place", but no release names
    it. The risk is real only for a frame with the origin of the top page.
  - **Problem in the reference:** after 30 retries of the clear (about 90
    s from the fill), the hold of a frame fill goes by the URL of the top
    page only (`server/browser-secret-hold.ts:43-49`). When the top URL
    then changes and the frame stays, page scripts are allowed again, and
    the password can still be in the field of the frame (test
    `server/browser-secret-hold.test.ts:69-82`).
  - What: at the limit, the server reloads the frame or closes the tab,
    and keeps the hold of the whole tab until one of them is done. A hold
    with a clear also gets an end in time.
- **P1625 (when `fill_login` comes into the plan). Each outcome of a fill is
  a typed value.**
  - Kind: better than the reference. A judgment call: no release problem.
    Our rule in `AGENTS.md` is that the runtime returns typed refusals.
  - **Problem in the reference:** each refusal of a fill is free text
    (`server/login-fill.ts:692-767`,
    `server/host/fill-login-turn.ts:82-114`). A test or a window must
    match English words to know what went wrong.
  - What: an enum (moved, reset, unconfirmed, no control, turn ended,
    browser busy, and others). The words come from the enum.

### New facts for the proposals that exist

- **P19 and P22** (the secret stores): the mask now reads the `bots` of
  each saved login and saved secret (`server/vault-store.ts:590-602`,
  `:639`). The provider credentials stay masked for every bot
  (`:595-599`). A port of the Vault needs the `bots` field on each held
  value.
- **The facts of `fill_login`**: the turn of `fill_login` is recorded for
  the first time (`server/host/fill-login-turn.ts:45-116`). The bot gets
  only `ok` and the text (`:108`). The turn claims the browser as a
  resource (`:87-89`). Our runtime has the same pattern of a resource for
  each turn.

### Lines that moved

- `server/index.ts:744` (the hold of a linked value) is `:749`.
- `server/bot-logins.ts:145`, `:154`, `:161` are `:146`, `:155`, `:162`.
- `server/vault-store.ts:629-639` (`remember`) is `:655-673`.
  `secretValues()` is now `secretValuesFor(botId?)` at `:590-602`.
- `server/login-fill.ts:665`, `:679-682` are `:839`, `:855-856`.

## Update to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`. No commit
of the range changes the Vault code or the two providers. This update has
no new proposal here.

### New facts

- **The secret card** (no proposal of this file): a Vault pick on a
  secret card checks the thread and the person of the conversation
  (`server/routes/secret-cards.ts:60-62`). Since `3da2f0278f` the verbs
  `provided`, `resume` and `dismiss` of that card do the same (`:121-123`).
  P1702 of [`write-only-secrets.md`](write-only-secrets.md) proposes one
  check before each verb.

### Lines that moved

- `server/index.ts:749` (the hold of a linked value) is `:748`.
- `server/index.ts:3922` (the result of a hand-off, in the new proposals
  of the update to `68e42e6e61`) is `:3921`.
- `server/index.ts`: the two waits for `fresh()` of P561 (`:7784` and
  `:9674` at `42f86aefd`, `:7778` and `:9653` at `54a74441f`) are `:7765`
  and `:9638`. `:14935-14940` of P975 (at `54a74441f`) is `:14928-14933`.
- `server/system-prompt.ts`: `:18-28` does not move. `:173` and `:237`
  (at `42f86aefd`) are `:176` and `:246`. They moved before `68e42e6e61`.
  The range changes only the widget text of this file.
- `server/vault-store.ts`, `server/bot-logins.ts`, `server/login-fill.ts`
  and `server/host/secret-cards.ts` have no diff in the range.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line of the reference here is at `551b3a887f` (after the
tag v0.1.199 = `e096d48b4c`). No commit of the range changes the Vault
code or the two providers. This update has no new proposal here.

### New facts

- **P562** (the secrets are a typed field, so they cannot go into the
  argument list): a value that the Vault filled into a bot's own MCP
  server travels with the launch of the engine. For one day of `main`
  (`bfefcb28e6`), the code that keeps the last launch of each bot wrote
  that value to `engine-launches.json`. Its patterns of secret shapes did
  not know the names. `d29f7bbd14` keeps no launch with such a server and
  cleans an older file at load (`server/engine-prestart-saved.ts:27-30`,
  `:77-86`). Both are inside v0.1.199, so no tagged release wrote the
  values. A typed secret field with no `Serialize` (P20 of
  [`write-only-secrets.md`](write-only-secrets.md)) makes this write fail
  to compile. P1787 of that file asks for an allow list of the values that
  may go on a command line.

### Lines that moved

- `server/index.ts:748` (the hold of a linked value) is `:747`, and
  `:3921` (the result of a hand-off) is `:3920`.
- `server/index.ts`: the two waits for `fresh()` of P561 (`:7765` and
  `:9638` at `741b0e8684`) are `:7764` and `:9637`. `:14928-14933` of
  P975 is `:14693-14698`.
- `server/system-prompt.ts`: `:18-28` does not move. The range changes
  only `computerPrompt` (`:188`, `:190`).
- `server/vault-store.ts`, `server/bot-logins.ts`, `server/login-fill.ts`,
  `server/host/secret-cards.ts`, `server/host/bitwarden-cli.ts` and
  `server/host/bitwarden-vault.ts` have no diff in the range.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the section "Changes up to `3597bf62b6` (v0.1.200
and v0.1.201)". Each line of the reference here is at `3597bf62b6` (the
tag v0.1.201). The tag v0.1.200 = `a475ee0999` is in the range. One
commit changes this feature: `08143731d8`. A Bitwarden login now fills
only where one of its saved URIs matches the page address, with the match
mode of that URI. The numbers P1851 to P1853 are for this file only. The
author gives the P-numbers.

### New proposals

- **P1851 (when `fill_login` comes into the plan). A "starts with" rule
  matches the whole origin first, then the path at a `/`.**
  - Kind: better than the reference. The theme is "A secret or an access
    right in the wrong place".
  - **Problem in the reference:** "starts with" is a raw prefix test of
    the address (`server/host/bitwarden-uri-match.ts:182-183`). A saved
    `https://example.com` is a prefix of
    `https://example.com.evil.net/login`. The place of the candidate is
    made from the page host (`:201-209`), so the origin check cannot
    refuse it (`shared/logins.ts:194-198`). The password goes to the
    other site.
  - What: parse the saved URI and the page address. The scheme, the host
    and the port must be equal. Then the path of the page must equal the
    saved path, or start with it at a `/`. A saved URI that does not
    parse matches nothing.
  - Test: a saved URI with no path, and the pages `example.com.evil.net`,
    `example.com:8443` and `example.com/pathology` for a saved `/path`.
- **P1852 (when `fill_login` comes into the plan). The origin check of a
  candidate comes from the saved rule, not from the page.**
  - Kind: better than the reference.
  - **Problem in the reference:** `bitwardenPlaceForPage` returns
    `hosts: [pageHost]` (`server/host/bitwarden-uri-match.ts:201-209`).
    So `loginOriginCheck` (`server/login-fill.ts:479`) agrees with the
    page in all cases, and `acceptsPage` is the only check. A wrong
    match in one function fills the wrong site. The two checks are not
    independent.
  - What: the place of a candidate holds the host of the saved URI (for
    host, starts with and exact) or its registrable site (for base
    domain). A regular-expression rule must also name the host that it
    may fill, or it fills nothing. Then a second check can refuse a
    match that the first got wrong.
- **P1853 (decision, when linked managers come into the plan). An unknown
  default match mode is the strict mode.**
  - Kind: better than the reference.
  - **Problem in the reference:** a URI with no `match` uses the default
    of the account. `bw` does not give that default, so the code uses
    base domain, the widest mode with a host (`:1-3`, `:17-18`). An
    account whose default is host or exact gets a wider fill than in
    Bitwarden.
  - What: when the default is not known, use host. Show the person one
    line in Settings that says so, and let the person choose base domain
    for the account.
  - Also: an unanchored regular expression (`:186-187`) matches a page
    whose query holds the text. Say this in Settings next to a
    regular-expression login, or anchor the pattern to the whole address.

### New facts for the proposals that exist

- **P1623** (a frame only on the origin of the top page or a saved host):
  for a Bitwarden login with a host, starts-with, exact or
  regular-expression rule, the reference now keeps a frame on the host of
  the top page (`exactHost` true, `server/host/bitwarden-uri-match.ts:208`)
  and checks the frame address with `acceptsPage`
  (`server/login-fill.ts:553-555`). A base-domain rule still fills a frame
  on any host of the site. 1Password and Secrets Manager do not change.
  So the problem of P1623 stays for base domain and for the other
  providers.
- **P1625** (each outcome of a fill is a typed value): a refusal by the
  match mode of a URI uses the same free text as a refusal by the host:
  "This page's host (...) is not one the saved login for ... fills on"
  (`server/login-fill.ts:479-480`). The text names the host also when the
  host is correct and only the path or the mode refuses. An enum value
  for each cause (wrong host, no URI rule matches) makes the two cases
  clear.
- **P1622** (a held value from a linked manager; catch-up after batch
  26): the Vault store, which holds the linked values
  (`server/index.ts:751`), and the card vault still mask one after the
  other (`server/index.ts:739`, `server/host/secret-cards.ts:175`,
  `shared/redact.ts:151-157`). So a short linked value can leave the tail
  of a longer card value readable. P1854 of
  [`write-only-secrets.md`](write-only-secrets.md) proposes one pass for
  all sources, and covers the linked values too.
- **A note, not a proposal.** The second commit inside `08143731d8` bound
  each write to the document address that passed the match. The third
  commit removed that change, so the type of the fill stays as before
  (commit message). This is a feature that was added and then removed
  inside one pull request.

### Lines that moved

- `server/login-fill.ts`: +2 from line 20. `:620` (P1623) is `:622`, and
  `:567-568` is `:569-570`.
- `server/host/bitwarden-vault.ts:246` (the old `exactHost: false`) is
  gone. The places of a login are now at `:245-258`. The other lines,
  from `551b3a887f`: 14 to 110, +1. 111 to 119 removed. 120 to 252, -8.
  261 to 361, -1. From 363, +26. So `:142-147` is `:134-139`, `:164` is
  `:156`, `:184-186` is `:176-178`, `:191-193` is `:183-185`, `:196` is
  `:188`, `:207` is `:199`, `:262-265` is `:261-264`, `:275-293` is
  `:274-292`, `:348` is `:347`, `:358` is `:357`, `:377` is `:403`.
  `:2`, `:3-4` and `:16` hold, and `:72-85` is `:73-86`.
- `server/vault/providers.ts`: up to 29 hold. 30 to 39, +4. `:40-49` is
  `:44-58`. From 41, +9, so `:68-71` is `:77-80` and `:82-87` is
  `:91-96`. `:16-30`: the interface grows by 4 lines at `:30-33`.
- `server/bot-logins.ts`: up to 99 hold, from 100, +6. So `:101-103` is
  `:107-109`, `:107` is `:113`, `:128-131` is `:134-137`, `:145` is
  `:151`, `:146` is `:152`, `:195-210` is `:201-216`, `:224` is `:230`,
  `:225` is `:231`, `:230` is `:236`. `:69` and `:78` hold.
- `server/host/fill-login-turn.ts`: up to 58 hold, from 59, +1. So
  `:82-114` (P1625) is `:83-115`, and `:45-116` is `:45-117`.
- `shared/logins.ts`, `server/vault-store.ts` and
  `server/host/secret-cards.ts` have no diff in the range.
- Catch-up after batch 26: `server/index.ts:747` (the hold of a linked
  value) is `:751`.
