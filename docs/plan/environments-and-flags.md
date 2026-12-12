# Plan: Feature flags and local environments

Updated on 2026-12-12 to commit `3597bf62b6` (the release v0.1.201; v0.1.200 is in the range), batch 26: the section "Batch 26: the changes up to `3597bf62b6` (v0.1.200 and v0.1.201)" adds P1861 and P1862 and new facts for P1677, P1745 and P556, with lines at `3597bf62b6`.

Updated on 2026-12-08 to commit `551b3a887f` (upstream `main`, after the tag v0.1.199), batch 25: the section "Batch 25: the changes up to `551b3a887f` (v0.1.199 and after)" adds P1745 and new facts for P553, P556, P1083 and P554, with lines at `551b3a887f`.

Updated on 2026-12-07 to commit `741b0e8684` (upstream `main`, after v0.1.198), batch 24: the section "Batch 24: the changes up to `741b0e8684` (after v0.1.198)" adds P1677 and new facts for P1235 and P554, with lines at `741b0e8684`.

Updated on 2026-12-06 to commit `68e42e6e61`, the tag v0.1.198, for the notes of batches 20 to 22: the section "Batch 23: the notes up to `68e42e6e61` (v0.1.198)" adds P1651 and new facts for P553, P556 and P1080, with lines at `68e42e6e61`.

Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195. The section "Proposals from the changes up to `26a102f16` (v0.1.195)" adds P1556 to P1558 and new facts for P552, P556 and P1080, with lines at `26a102f16`.

The proposals from the research file
[`../research/features/environments-and-flags.md`](../research/features/environments-and-flags.md)
(batch 10, reference commit `fcce0b6de`). The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** 6 (the feature flags) and a new step for local environments,
  which does not exist yet. D10 gets a note.
- **State:** all open.
- **The main finding:** the server of the reference reads its data folder
  one time, when the module loads (`server/config.ts:679`). So a switch of
  environment must stop one server process and start another. When a
  rollback failed, the application had no lease and no server until a
  relaunch (`0b2c12707`, v0.1.145). The registry file reads as an empty
  list on any error, and the next save writes that short list over it
  (`electron/environments-file.mjs:21-23`, `electron/main.mjs:1523-1524`).

## Local environments

- **P545 (decision, the environments step). Switch the data folder inside
  one process.** `bot-desktop` asks `bot-core` to close the runtime and the
  store, release the lease, open the new `DataDir`, take its lease and open
  the store. A failure opens the old folder again. The engine processes
  still stop, as in the reference ("Running turns stop.",
  `src/locales/en.json:18`).
  - **Problem in the reference:** a failed rollback "left no lease and no
    server until a relaunch" (`0b2c12707`, v0.1.145). The correction added
    a revive with retries (`electron/environment-switch.mjs:86-105`) on top
    of a supervisor pause and a rollback restart
    (`electron/main.mjs:1565-1615`). On Windows the stop is a kill, and a
    kill writes no deferred save (`electron/main.mjs:346`). The release
    problems: "State lost at a restart or a crash" (v0.1.145) and "Process
    control on Windows".
  - Condition: this holds only if the core runs in the desktop process
    (D10). With a separate core process, we follow the reference.
- **P546 (decision, step 6). An operating-system file lock for the
  lease.** `data_dir.rs` holds an exclusive lock with `fs4`
  (`docs/comparison.md:66`). The system drops the lock when the process
  ends, so there is no process id and no probe. A record next to the lock
  names the host, and a folder whose record names another machine is
  refused.
  - **Problem in the reference:** process probes decide if the owner of the
    lease is alive. A reused process id on Windows needed corrections in
    v0.1.83, v0.1.138 and v0.1.165. One of them took over the lease of a
    live owner, so two servers used one folder (`c18fe85e5`). The probes
    block the main thread for up to 15 s
    (`electron/data-dir-lease.mjs:164-167`, `:420`). The release problem:
    "Process control on Windows" (v0.1.83, v0.1.138, v0.1.165).
  - What we give up: an advisory lock is not reliable on NFS or SMB. The
    host record keeps the check of the reference for a shared folder
    (`electron/data-dir-lease.mjs:124-130`, `:271-294`).
- **P547 (plan, the environments step, new facts for P76). A failed read of
  a list file never leads to a save over it.** `save` takes a value that
  only a successful `load` can make. A damaged or newer file gives a typed
  error, and the person is told. The write uses `atomic.rs` (step 6.3).
  - **Problem in the reference:** `environments.json` reads as an empty
    list on any error, with no log (`electron/environments-file.mjs:21-23`),
    and the next save writes the short list
    (`electron/main.mjs:1523-1524`). A file from a newer version reads as
    empty too (`electron/environments.cjs:301-302`). So a downgrade loses
    every named environment at the first save. `profiles.json` has the same
    fault (`electron/local-profiles.mjs:45-52`, `:82-87`). The release
    problem: "A file written over after a failed read" (v0.1.103, v0.1.107,
    v0.1.151).
- **P548 (plan, the environments step). A time limit on the switch and on
  the wait for work.** The switch is one function with one deadline. At the
  limit it stops the turns as a quit does, or refuses with a typed reason.
  - **Problem in the reference:** the switch has no overall limit. The
    stop, the start, a rollback start and the revive add up to minutes
    (`electron/main.mjs:293`, `:1174-1181`, `:1630-1642`). The wait of a
    profile switch asks the server each second with no limit, and a failed
    request counts as "not busy" (`electron/local-profiles.mjs:152-165`).
    The release problem: "A turn or a wait that does not end" (v0.1.15,
    v0.1.123, v0.1.151).
- **P549 (plan, the environments step). One record of where the
  application runs.** One `running` value, saved in the same step that
  opens the folder. A newer click cancels the older switch before it opens
  anything.
  - **Problem in the reference:** the folder that runs and the active
    identifier are two values (`electron/main.mjs:270-271`). A background
    switch skips the save of the active identifier (`:1616`). After a
    restart, the application can open another folder than the one that
    ran. The release problem: "State lost at a restart or a crash".
- **P550 (plan, new facts for P61 and P504). Each environment starts from a
  list of allowed variables.** The engine homes of the default accounts go
  under the `DataDir`. The person's own engine setup is a setting of the
  environment, off by default.
  - **Problem in the reference:** the server of every environment gets all
    of `process.env` of the desktop (`electron/main.mjs:1113`). The default
    Claude account uses the `~/.claude` of the person, outside the data
    folder. So "API keys are isolated per environment"
    (`docs/plans/local-environments.md:29-31`) is true only for named
    accounts. The release problem: "The person's own engine config reaches
    the bots" (v0.1.104, v0.1.170, v0.1.175).
- **P551 (choice, the environments step). One mechanism for more data
  folders on this computer.** The author decides if we build local
  environments, and which name and entry point we keep.
  - **Problem in the reference:** two lists exist side by side. Named
    environments are in `environments.json` (`electron/environments.cjs:5`).
    Profiles are in `profiles.json`, with at most 20 profiles
    (`electron/local-profiles.mjs:20-22`). The second mechanism reversed the
    design rule "never say workspace" (`50df92437`), and the documents
    describe only the first. The release problem: "A feature added, then
    removed or reversed" (section 6, "Where the data is").
- **P557 (plan, the environments step). The person sees the cause of a
  failed switch, create or forget.** The typed refusal of `bot-core` goes
  to the UI as a key with its own text, in one place.
  - **Problem in the reference:** each action shows one text for every code
    (`locked`, `busy`, `purge` and others)
    (`src/components/ConnectedWorkspacesSettings.tsx:110`, `:127`, `:142`).
    A failed switch can show two messages (`electron/main.mjs:1561-1564`).
  - Judgment call: no release names this.
- **P558 (plan, the environments step). Forget refuses before it acts, and
  says when files stay.** Check each refusal first. Return `kept_files`
  when the folder stays. Refuse a folder that holds the default folder.
  - **Problem in the reference:** forget stops computer sharing before it
    can refuse (`electron/main.mjs:1882`, `:1887-1900`). A purge that the
    guard skips still returns `ok: true` (`:1902-1908`). A new environment
    whose folder holds the default folder is accepted
    (`electron/environments.cjs:418`).
  - Judgment call: no release names this.

## Feature flags

- **P552 (plan, the skills step of P428, new facts for P76). The opt-out
  file refuses a save after a failed read.** The read stays "fail open" for
  turns, but a write after a failed read gives a typed error.
  - **Problem in the reference:** a damaged `library-opt-out.json` gives an
    empty set, and the next switch-off writes a file with only the new
    name. All earlier opt-outs are lost, and the person is not told
    (`server/skill-library.ts:323-353`). The index writers of the same
    module refuse in that case (`:391-392`, `:434-435`). No test covers the
    overwrite. The release problem: "A file written over after a failed
    read" (v0.1.103, v0.1.107, v0.1.151).
- **P553 (plan, step 6). One `Features` struct with its defaults in one
  place.** `settings.rs` has one struct with `serde` defaults. The settings
  UI and the runtime read the same value. A test lists every key.
  - **Problem in the reference:** a schema and a second type list the keys
    (`server/config.ts:200-229`, `:470`). The defaults are in about ten gate
    functions (`server/config.ts:599-651` and others) and again in the
    Settings registry. For `shareLearnedSkills`, Settings shows `off`
    (`server/app-settings/registry-config.ts:115`), but the runtime acts as
    `ask` (`server/skill-share.ts:34`). The document lists 18 of the 25 keys
    (`docs/feature-flags.md:44-61`).
  - Judgment call: no release names this.
  - **Changed by v0.1.190:** part of the problem is gone in the reference.
    `AppConfig` now takes `features` from the schema, so the second type
    list no longer exists (`server/config.ts:389`, commit `0897f8978`). The
    schema has 25 keys again, with the new `promotions`
    (`server/config.ts:184-213`). `docs/feature-flags.md` still lists 18
    of them, and not `promotions`. The defaults stay in many places:
    `promotions` has no server gate and is read inline
    (`server/index.ts:11595`, `src/lib/feature-flags.ts:105-108`). The
    window now also hides one known key by mode: the Skills library row
    shows only in Advanced mode
    (`src/components/settings/pages/FeaturesPage.tsx:57`). So "the server
    decides which switches show" is no longer the whole rule. See P1081. The
    proposal stays needed for the defaults.
- **P554 (plan, step 6, new facts for P22 and P77). A bad flag value
  refuses with its key, and does not reset all flags.** `load` gives a
  typed error that names the key. The desktop shows it and offers a dated
  copy, as the reference keeps 10 copies (`server/config-backup.ts:16`).
  - **Problem in the reference:** one wrong value in any checked section
    makes the whole stored config fail (`server/config.ts:543-547`). Then
    `loadConfig` uses all defaults, with only a console line (`:699-714`). So the "on unless false" features turn on.
  - Judgment call, near "State lost at a restart": the choices of the
    person are lost at the next start.
- **P555 (plan, step 6). A list of retired keys.** Follow the reference:
  drop the key and keep it on disk. Add a list of retired keys with the
  release that removed each, and a test that a retired key loads with one
  log line.
  - **Problem in the reference:** five flags were removed and one was
    retired. Cloud overflow lived six releases (`df207eb7a` in v0.1.90 to
    `3764befd6` in v0.1.96). The code drops a removed key with no log
    (`server/config.ts:199`, `:892-902`). The release problem: "A feature
    added, then removed or reversed" (v0.1.96, v0.1.152, v0.1.166,
    v0.1.182).
- **P556 (plan, step 6). One parser for environment overrides.** One
  function accepts the same words for every flag, and refuses an unknown
  word at start.
  - **Problem in the reference:** one idea has four parse styles.
    `OMB_CLOUD_COMPUTER_AUTO_REPLACE=true` works
    (`server/boat-recovery.ts:65-75`), and `OMB_PHONE_PUSH=true` does
    nothing (`server/phone-push.ts:77-81`). The document says "exactly 1 or
    0" for all (`docs/feature-flags.md:97-108`).
  - Judgment call: no release names this.
  - **Changed by v0.1.190:** the claim stays true. `phonePushEnabled` is
    now at `server/phone-push.ts:79-83`. The mute of single bots on a phone
    adds no flag and no variable.

## Notes

- `docs/comparison.md:251` cites `server/config.ts:219-248`. The lines are
  now `server/config.ts:199-229`.
- The data folder lease needs a research row of its own. No finished file
  reads `electron/data-dir-lease.mjs` (864 lines) completely.
- The code history adds v0.1.165 (`c18fe85e5`, `fafedc516`) to "Process
  control on Windows". `MEMORY.md` says to change section 5 of
  `changelog.md` only for a new release, so this is a note for the author.
- The update to v0.1.187 (reference `238f2c67e`) adds no proposal to this
  file. New facts for the proposals above:
  - P555: `features.teamBoard` was removed in `c01144826` (v0.1.186). The
    reference has now removed six flags and retired one. An old file with
    the key loads, and the key is dropped (`server/config.ts:200-229`).
  - P553: the schema has 24 keys at `238f2c67e`, and the document still
    lists 18 of them.
  - P556: `phonePushEnabled` is now `server/phone-push.ts:78-82`. Phone
    push added no flag and no variable.

## Proposals from the changes up to `fa1a92378` (after v0.1.187)

The main session gives these proposals their P-numbers. Each line number
below is at `fa1a92378`. v0.1.188 has no tag and no release, so no commit
below is in a release.

- **P983 (the environments step, which does not exist yet, with P547 and
  P551). One list of the places that can be opened, for each menu and the
  rail.**
  - Kind: better than the reference.
  - **Problem in the reference:** after the move to an own server, the
    places menu and the Server menu still offered "This computer", and a
    choice of it landed back on the server (message of `1b683831a`). The
    fix adds a `localPlace` option to each of the two menus
    (`electron/environments.cjs:79`, `:86`, `electron/menu.mjs:87`, `:106`),
    and main passes it in two places (`electron/main.mjs:1515`, `:2689`).
    The rail of places computes its own list from its own inputs
    (`electron/main.mjs:2599`). My Cloud as home uses a third list
    (`electron/environments.cjs:83`, `:109`). So the rule "this computer is
    no place under a home" lives in several places, and the fix came for
    two of them only. No theme of `changelog.md` section 5 has this
    problem, so this is a judgment call.
  - What: `bot-desktop` has one function that gives the places that can be
    opened now, from the saved list and the state of the home. Each menu
    and the rail read it. A test: with a home on another server, the list
    has no local place.
  - Condition: our plan has no remote server under D10, so this applies
    only if the places of the reference come into our plan.

## Proposals from the changes up to `54a74441f` (v0.1.190)

The main session gives these proposals their P-numbers. Each line number
below is at `54a74441f`. The commits of the section "Changes up to
`fa1a92378`" ship in this release too, so P983 now answers a released
fix.

- **P1080 (plan, step 6). A flag change applies its start effects at once,
  or the row says that it applies after a restart.**
  - **Problem in the reference:** the person can now turn on the Skills
    library from Settings → Features
    (`src/components/settings/pages/FeaturesPage.tsx:57`). The sweep of the
    library runs only at start, and only when the flag is on
    (`server/index.ts:2816-2831`). The sweep moves the skills of each bot
    into the library and adds them to the list of assigned skills of the
    bot (`server/skills-library-migration.ts:167-190`). So after the
    switch, the library runs without the sweep until the next start. The
    row does not say so. What a turn does in that time is not verified.
    The nearest theme of `changelog.md` section 5 is "State lost at a
    restart or a crash", but no release names this. It is a judgment call.
  - Options:
    - a. Follow the reference: the sweep runs only at start.
    - b. The flag change in `bot-core` runs its start effects in the same
      transaction as the config write, and writes the event of each change.
    - c. A flag with a start effect has a typed mark `applies_after_restart`,
      and the row says "Applies after a restart".
  - Why: a switch in the window must do what it says when the person
    presses it.
- **P1081 (plan, step 6, new facts for P553 and P513). A switch of the
  Features page shows in each mode while its value is not the default.**
  - **Problem in the reference:** the Skills library row shows only in
    Advanced mode, also when the library is on
    (`src/components/settings/pages/FeaturesPage.tsx:49-50`, `:57`). The
    design rule says that the page is there "so Simple mode can turn off
    one feature at a time without switching to Advanced"
    (`DESIGN.md:60-62`). So a person in Simple mode who has the library on
    cannot see it or turn it off there. No theme of `changelog.md` section
    5 names this, so this is a judgment call.
  - What the reference does: the window hides the row by mode. The comment
    says that the Skills section is on the Bots page, "which only Advanced
    lists" (`FeaturesPage.tsx:49`).
  - Options:
    - a. Follow the reference: the row is in Advanced mode only.
    - b. The row shows in each mode when its value is not the default
      (here: on). With the one mode of P513, this rule is not needed.
  - Why: a person must always be able to undo a choice from the place
    where the choice shows its effect.
- **P1082 (plan, step 6, a choice). A flag for promotional messages.**
  - What the reference does: `features.promotions`, on unless `false`
    (`server/config.ts:213`, `server/index.ts:11595`,
    `src/lib/feature-flags.ts:105-108`). A row "Promotional messages" on the
    Features page (`FeaturesPage.tsx:58`). When it is off, the window hides
    the offers and the sponsored cards, and keeps product news and release
    notes (`src/components/AppNotices.tsx:83`, `docs/announcements.md:37`).
    The server sends the same content as before.
  - What we do: we show no offers and no sponsored cards.
  - Options:
    - a. Not needed now. Record that we have no promotional content.
    - b. Follows the reference. If offers come later, add the key to the
      `Features` struct of P553, on unless `false`. When it is off, hide
      the whole feature (`DESIGN.md:62-63`).
  - Why: a key with nothing behind it is noise in the settings.
- **P1083 (plan, step 6, with P553). A switch that adds a wait before each
  reply is off unless the person chooses it.** Follows the reference
  (`7344b99cd`).
  - What the reference does: `decider.jobs.turnEffort` is a job of the
    decision model, outside `features` (`server/decider/config.ts:68`,
    `:92`). Each other job is on unless `false`. This job is on only when
    `true` (`server/decider/index.ts:77-81`). The row "Reasoning effort
    per message" is in Helpers, Advanced mode
    (`src/components/DecisionModelSettings.tsx:439-449`). The text says it
    "can add up to a second and a half before a reply starts"
    (`src/locales/en.json:4444`, `server/decider/turn-effort.ts:7`).
  - Our port: the default sits with the key in the settings type, as P553
    does for `features`, not in a test of the job name. A test lists the
    default of each job.
  - Why: it answers "A turn or a wait that does not end" in part. The
    reference first turned Auto effort on for each person with Helpers
    (`10e9fe26a`), and then put it behind this switch in the same range.
    That is "A feature added, then removed or reversed".

## Proposals from the changes up to `b73c43d5e` (v0.1.192)

Each line in this section is at
`b73c43d5e` (the tag v0.1.192, 2026-12-02).

- **P1235 (plan, step 6, with P1080). Reload the settings file.** Follows
  the reference (`cf7237a2c`).
  - What the reference does: `POST /api/config/reload`, open only to the
    desktop app's own main process, reads `config.json` again
    (`server/routes/config-reload.ts:20-29`, `server/move-back.ts:65-68`).
    It checks the text with the strict schema, keeps the running settings
    on any error, and never quotes the file in a reply
    (`server/config-reload.ts:111-131`, `:28-30`, `:87-98`). It refuses
    when the file changes during the reload (`:134`). It applies only the
    sections that need no restart, and names the held sections in its
    reply (`:15-24`, `:139-150`). It writes nothing to disk.
  - Our port: one `bot-core` function takes the text of the settings file
    and the running settings, and returns the applied and the held
    sections. The desktop shell calls it. No HTTP route is needed while
    D10 has no server.
  - Options for the held sections:
    - a. Follow the reference: one list of the names of the sections that
      need a restart (`server/config-reload.ts:15-22`).
    - b. A typed mark on each settings field, so that a new field cannot
      be left out of the list. This is a judgment call: no release names
      a section that a reload applied when it needed a restart.
  - Why: follows the reference. It also gives P1080 option c its data:
    the reply names what applies after a restart.
- **New facts for P553 and P554.** The reference keeps two new server
  switches outside `features`, `teammateSkills` and `maxTurnToolCalls`,
  in their own module with defaults (`server/config-switches.ts:1-14`). A
  bad stored value of them gives the default and one log line, and never
  sets the file aside (`:20`, `:37-54`). Other keys still fail the whole
  file at start. This supports P554 for these two keys.
- **Lines that moved.** `server/index.ts:11595` (P1082) is now `:11591`.
  `server/index.ts:2816-2831` (P1080) is now `:2812-2827`.

## New facts at `eb9059671` (v0.1.193) for proposals that exist

The research file has the changes in its section "Changes up to
`eb9059671` (v0.1.193)". Each line number below is at `eb9059671`
(2026-12-03, the tag v0.1.193). This update has no new proposal for this
file.

- **P553** (one `Features` struct with its defaults): the schema has 26
  keys, with the new `continueAfterLimit`, off unless `true`
  (`server/config.ts:213`). Its default is in one more gate function
  (`server/host/continue-after-limit.ts:9`), and the answer of
  `GET /api/config` calls that gate (`server/index.ts:11585`). The
  setting is on the AI page, not on the Features page
  (`shared/settings-places.ts:56`). So the defaults are now in one more
  file, and P553 stays needed. When we port this feature, its key goes in
  the `Features` struct of P553 with `false` as its default.
- **P556** (one parser for environment overrides): two box switches use
  styles that exist. `OMB_BOT_BOX` is trimmed and lower case, takes nine
  words and `required`, and gives the default for any other word
  (`server/bot-box/detect.ts:52-58`). `OMB_SERVER_IMAGE` counts only when
  it is exactly `1` (`:40-41`). A wrong word such as
  `OMB_BOT_BOX=requird` gives the default, and the box is then not
  required. The log line names the reason of the box, not the wrong word
  (`server/bot-box/box.ts:377-383`). This supports the part of P556 that
  refuses an unknown word at start.
- **P550** (each environment starts from a list of allowed variables): on
  a self-hosted box, the reference no longer lets
  `OMB_CLAUDE_INHERIT_USER_CONFIG` reach a background Claude call
  (`server/drivers/claude-background.ts:31-39`). A call that loads the
  settings of the person runs their `apiKeyHelper` and hooks (`:33-35`).
  At `68e42e6e61` the reason is at `:30-35` (the `apiKeyHelper` words at
  `:32-33`) and the rule `backgroundIsolated` at `:36-38`.
  This is one more case of the release problem that P550 names. With
  P550, the server's own calls never take the person's engine setup, in
  any environment.

### Lines that moved

From `b73c43d5e` to `eb9059671`:

- `server/index.ts:11591` (P1082) is now `:11590`.
- `server/index.ts:2812-2827` (P1080) is now `:2813-2828`.

## Proposals from the changes up to `26a102f16` (v0.1.195)

The facts are in the research file, section "Changes up to `26a102f16`
(v0.1.195)". Each line number here is at `26a102f16`.

- **P1556 (plan, the skills step of P428, with P552). The list of restored
  skill copies refuses a write after a failed read, and a damaged list
  stops the rollback.**
  - **Problem in the reference:** a damaged or unreadable
    `restored-archive-slots.json` reads as an empty list, with no log
    (`server/skills-library-migration.ts:255-264`). So at the next start
    the rollback puts back each skill that the person deleted after an
    earlier rollback. Then the write keeps only the current bot
    (`:266-276`), and the records of all other bots are lost. A failed
    write is only a log line (`:273-275`). The release problem: "A file
    written over after a failed read" (v0.1.103, v0.1.107, v0.1.151,
    v0.1.190). It came in v0.1.194 (`5a1ce0d900`).
  - Options:
    - a. Follow the reference.
    - b. A failed read of the list gives a typed error. The rollback then
      puts nothing back for any bot and tells the person once. A write
      needs a value that only a good read makes (the rule of `README.md`
      for this problem).
    - c. As b, and the list is rows in the store, written in the same
      transaction as the restored manifest entry.
  - Recommended: b, or c when the skills step keeps its state in the store.
- **P1557 (plan, step 6, only if we send usage data or a check-in). Follow
  the reference: privacy switches with one function for the value in
  force.**
  - The reference keeps `privacy.offTheGrid`, `usageData` and
    `dailyCheckin` in the config, and one function gives the value in force
    with the reason (`shared/privacy.ts:60-74`). An environment variable
    can only turn a switch to the private side (`:44-58`). Off the grid
    keeps the other choices, so they come back when it is off.
  - In `bot-core`: one `Privacy` struct with the three fields and a typed
    `forced_by`. The parser of P556 reads the variables.
  - Differences: none, except that P556 refuses an unknown word at start.
    The reference ignores it with no log (`shared/privacy.ts:39-40`).
- **P1558 (plan, step 3 or step 9). The telemetry opt-outs of an engine are
  a capability of its driver.**
  - **Problem in the reference:** one fixed list of variable names, keyed by
    CLI name in a comment, is set on every ACP engine process
    (`server/privacy.ts:27-45`, `server/drivers/acp/core.ts:345`). On
    2026-12-04 `430f49b319` also set Claude Code's `DISABLE_TELEMETRY`, and
    `9f911a590d` removed it on the same day, because it also turned off
    the feature flags that Claude Code's MCP features need
    (`server/privacy.ts:30-32`). The release problems: "Sign-in to an
    engine, and engine CLIs that change" and "A feature added, then
    removed or reversed". Both came in v0.1.195 before the tag.
  - Proposal: each driver states the variables that stop only its
    telemetry, with the CLI version that documents them, and a test per
    driver. The host sets them when usage data is off. This follows our
    rule "Engine behaviour is gated by capability flags on the driver"
    (`AGENTS.md`).

### New facts at `26a102f16` for proposals that exist

- **P556** (one parser for environment overrides): v0.1.195 adds three
  more styles. `OMB_TELEMETRY` and `OMB_DAILY_CHECKIN` take only off words,
  `OMB_OFF_THE_GRID` takes only on words, and `DO_NOT_TRACK` counts any
  value that is not empty and not an off word (`shared/privacy.ts:37-58`).
  `OMB_CLAUDE_USER_HOOKS` counts only as exactly `1`
  (`server/drivers/claude.ts:842`). An unknown value is still ignored with
  no log.
- **P1080** (a flag change applies its start effects at once): the start
  effect now goes both ways. While the library is off, each start puts
  back the archived copies (`server/index.ts:2826`). So after a switch-off
  in Settings, the copies stay archived until the next start. The sweep
  at start is now at `server/index.ts:2814-2826`.
- **P552** (the opt-out file refuses a save after a failed read): the
  reader and writer move to `server/skill-library.ts:331-361`. A rename of
  a library skill now refuses on a damaged opt-out file
  (`server/skill-library.ts:603`), but a switch-off still writes over it.
  P1556 is the same problem in a new file.

### Lines that moved

From `eb9059671` to `26a102f16`:

- `server/index.ts:11590` (P1082) is now `:11585`.
- `server/index.ts:2813-2828` (P1080) is now `:2814-2826`.
- `server/skill-library.ts:323-353` (P552) is now `:331-361`.

## Batch 23: the notes up to `68e42e6e61` (v0.1.198)

The research file has the facts in its section "Changes up to
`68e42e6e61` (v0.1.198), batch 23". Each line number here is at
`68e42e6e61` (the tag v0.1.198).

### New facts for proposals that exist

- **P553** (one `Features` struct with its defaults): the schema now has
  29 keys (`server/config.ts:185-214`). The three new ones are `allPlaces`
  (v0.1.196), `placesWorkTogether` and `moveBetweenPlaces` (v0.1.198),
  each off unless `true`. Two of them are read only by the desktop app
  (`electron/own-places.mjs:168`, `electron/place-move-main.mjs:106`), and
  one by the server at each use (`server/index.ts:1403`). Their defaults
  are in three more places, so P553 stays needed.
- **P556** (one parser for environment overrides): no new override for a
  flag. One more server-only variable, `OMB_COMPOSIO_WEB`, takes any text
  as the address of a sign-in page (`server/composio-sign-in.ts:11`).
- **P1080** (a flag change applies its start effects at once): no change.
  The sweep at start is still at `server/index.ts:2814-2826`.
- **P1600** of [`app-settings.md`](app-settings.md) (a switch that only the
  desktop reads): `moveBetweenPlaces` is a second case. Its document says
  that it needs `allPlaces` too (`docs/feature-flags.md:64`), but the
  config schema does not check this (`server/config.ts:214`).

### Lines that moved

From `26a102f16` to `68e42e6e61`:

- `server/index.ts:11585` (P1082, the `features` answer) is now `:11584`.
- `server/skill-library.ts:331-361` (P552) does not move.

### New proposals

The main session gives the P-numbers.

- **P1651 (plan, step 6 and the backup step, with P553). A restore keeps
  the switches of the destination that decide what may leave it.** Each
  key of `Features` has a typed mark: portable, or kept by the
  destination. A restore copies only the portable keys and keeps each
  other key of the destination as it is, also when the backup has no
  value for it.
  - Kind: better than the reference. Judgment call: the case comes from
    the code, and no release note names it.
  - **Problem in the reference:** a restore puts the whole `features`
    object of the backup in place of the object of the destination
    (`server/workspace-backup-policy.ts:7-10`, `:29`, `:32-39`). Only
    `sharedComputers` stays, because it "opens routes and a desktop
    connector here" (`:21-22`). The test shows that a key that the backup
    does not have is dropped (`server/workspace-backup-policy.test.ts:52`).
    `placesWorkTogether` (v0.1.198) keeps work that a webhook, a Bot API
    key or a guest started from going to another place of the person
    (`server/bot-link/owner-lineage.ts:1-5`). Off, "nothing is kept back"
    (`:30`). So the restore of a backup that was made before v0.1.198, or
    with the switch off, turns this guard off with no notice, and that
    work crosses the link again. The release theme is "A secret or an
    access right in the wrong place" of section 5 of `changelog.md`
    (v0.1.154, v0.1.193). The reference itself keeps `sharedComputers` for
    the same kind of reason, but its list has one name and no rule for a
    new key.
  - Options:
    - a. Follow the reference: one list of names that the restore keeps.
      Add each guard to it by hand.
    - b. A typed mark on each key of `Features`, as said above. A test
      fails when a key has no mark.
  - Recommended: b. A new key cannot be added without a restore rule.
  - Why: a restore must never widen what leaves a place.


## Batch 24: the changes up to `741b0e8684` (after v0.1.198)

The source is the section "Changes up to `741b0e8684` (after v0.1.198)"
of
[`../research/features/environments-and-flags.md`](../research/features/environments-and-flags.md).
Each line of the reference here is at `741b0e8684`.

- **P1677 (plan, step 6, with P1235 and P554). One reload path with one
  typed result, and the same parse as start.**
  - Kind: better than the reference.
  - **Problem in the reference:** at `741b0e8684` the start and the reload
    read the same file in two ways. The start removes each bad value and
    keeps the rest (`ae6bcd3537`, `server/stored-config.ts:68-113`,
    `:130-144`). The reload checks the strict schema and refuses the whole
    file (`server/config-reload.ts:129-133`). So a file with one bad value
    is refused by a reload but runs after a restart, with other settings
    than the person sees in the file. Also the reload has two triggers with
    two access rules: the route checks the desktop main process, the
    signal checks nothing in the code (`server/index.ts:12182`), and the
    signal is off on Windows (`server/config-reload.ts:190`). The release
    theme is "State lost at a restart or a crash" (settings that change at
    a restart).
  - What:
    1. One `bot-core` function `parse_settings(text) -> Result<Parsed,
       SettingsRefusal>` serves the start and the reload. `Parsed` has the
       settings and the list of removed fields, by name only.
    2. The reload returns a typed result: `Applied { applied, held,
       removed }` or a refusal with a code. The desktop and the CLI
       (P1674) call the same function. No trigger depends on the system.
    3. P554 decides whether a bad value removes only itself or refuses the
       file. Start and reload follow the same choice.
    4. A test loads one file with a bad value through start and through
       reload, and expects the same settings.
- **New fact for P1235.** The reference now also reloads on SIGHUP off
  Windows (`server/config-reload.ts:182-204`), revokes the MCP broker
  tokens of a changed server on reload (`:153`), and logs each reload in
  fixed words that never quote the file (`:167-180`). Our port has no
  server signal while D10 holds. The token revoke is needed if our
  settings hold MCP headers: a reload must end each grant whose server
  changed.
- **New fact for P554.** `ae6bcd3537` is the reference's own answer: a
  bad value no longer resets all settings at start. Only the bad value
  goes, and the warning names the field (`server/stored-config.ts:94-103`,
  `:122-128`). The save still writes on a file that fails the schema, so
  the bad value stays in the file (`server/config.ts:846-849`,
  `server/config-backup.ts:43-59`).

## Batch 25: the changes up to `551b3a887f` (v0.1.199 and after)

The source is the section "Changes up to `551b3a887f` (v0.1.199 and
after)" of
[`../research/features/environments-and-flags.md`](../research/features/environments-and-flags.md).
Each line of the reference here is at `551b3a887f`. The new
proposal: P1745.

- **P1745 (plan, step 6, with P556). Each environment variable of the
  core is declared in one typed list, and a test switch is not in a
  release build.**
  - Kind: better than the reference.
  - **Problem in the reference:** `d4b921748a` added
    `OMB_TEST_LOOPBACK_CLOUD`, a switch for tests that lets the shipped
    server ask a Cloud over plain `http` on this computer
    (`server/routes/bot-link.ts:67-69`,
    `server/bot-link/protocol.ts:122-126`). The commit gave it no rule for
    the bot box, so the test that lists every `OMB_` name failed on
    `main` until `66d931cf01` added it by hand
    (`server/bot-box/env.test.ts:58`). The list of names is a test file
    that a person keeps by hand. The code that reads the switch ships in
    every build, and only a comment says that no install sets it
    (`server/routes/bot-link.ts:67-68`). The release problem: "Tests that
    fail by chance, and a red main branch" (v0.1.77, v0.1.99). The plain
    `http` path is limited to loopback, so the access risk is small; that
    part is a judgment call.
  - What:
    1. One module of the shell crate declares each variable that the core
       reads: its name, its type, its parser (P556), and whether it may
       enter an engine process. The reader takes only declared names. A
       name with no declaration does not compile.
    2. A switch for tests is read only under `#[cfg(test)]` or a Cargo
       feature that a release build does not turn on. A test of the
       release profile checks that the switch has no effect.
    3. The list of names that may enter an engine process (P61, P550) is
       made from the same declarations, not kept as a second list.
  - Why: one list cannot go out of step with the code, and a test switch
    cannot change the behaviour of a build that a person installs.

### New facts for proposals that exist

- **P553 (one `Features` struct with its defaults):** `GET /api/config`
  now names `placesWorkTogether` (`server/index.ts:11583`, `34057b388f`).
  The flag also lets the desktop app link each own server
  (`docs/feature-flags.md:62`). The schema still has 29 keys. Its
  defaults are still in several places: the answer line tests
  `=== true` for it (`server/index.ts:11583`), and the server reads it at
  each use (`:1401`).
- **P556 (one parser for environment overrides):** `OMB_THREAD_ROWS`
  takes `off` or `shadow` and logs and ignores any other word
  (`server/thread-rows-switch.ts:28`, `:33-34`). On a data folder that is
  already flipped to rows, `off` is ignored with one log line
  (`:29-32`). So the state of the data can overrule an operator's
  variable, and only the log says so. P556 should refuse such a variable
  at start with a typed reason that the health report shows, not a log
  line only. Six new variables in the range are not overrides of a flag
  (research item 3).
- **P1083 (a switch that adds a wait before each reply):** the wait is
  no longer fixed. `decider.timeouts.turnEffortMs` and `roomRoutingMs`
  take 50 to 30,000 ms in `config.json` (`server/decider/config.ts:13`,
  `:71`, `shared/decider-timeouts.ts:1-2`). The default is 1,500 ms, or
  5,000 ms on Workers AI (`server/decider/index.ts:26`, `:28`, `:97-99`).
  The settings window has no field for it (`d7ece5d3b3`). Our port: the
  default and the bounds sit with the key in the settings type, as P1083
  says, and the default of each provider is one value of the provider,
  not a test of its name.
- **P554 (a bad flag value refuses with its key):** the prune of the
  dated copies now keeps the copy that a restore reads from
  (`server/config-backup.ts:141-146`, `a0a5de52d4`). Ten copies are still
  kept. Our dated copy, if we keep one, must not be pruned while a
  restore uses it.

### Lines that moved

From `68e42e6e61` and `741b0e8684` to `551b3a887f`:

- `server/index.ts:11584` (P1082, the `features` answer) is now
  `:11583`.
- `server/index.ts:1403` (P553, `placesWorkTogether`) is now `:1401`.
- `server/index.ts:2814-2826` (P1080, the sweeps at start) is now
  `:2812-2824`.
- `server/index.ts:12182` (P1677, the SIGHUP install) is now `:12181`.

## Batch 26: the changes up to `3597bf62b6` (v0.1.200 and v0.1.201)

The source is the section "Changes up to `3597bf62b6` (v0.1.200 and
v0.1.201)" of
[`../research/features/environments-and-flags.md`](../research/features/environments-and-flags.md).
Each line of the reference here is at `3597bf62b6`. The new
proposals: P1861 and P1862.

- **P1861 (plan, step 6, with P1745). A test changes a time or a limit
  through a typed argument, not by a rewrite of the source text.**
  - Kind: better than the reference.
  - **Problem in the reference:** the range adds six loader hooks. Each
    one rewrites one constant of a module when it loads, if a test
    variable is set (research item 3). The checks that keep a hook away
    from real data are not the same in each hook. The hooks of check-backs
    and of routines need only some `OMB_DATA_DIR`
    (`server/testing/check-back-clock-hooks.mjs:10`,
    `server/testing/routine-clock-hooks.mjs:11`). Others need the data
    folder under `HOME` (`server/testing/body-deadline-clock-hooks.mjs:9`,
    `server/testing/connections-clock-hooks.mjs:9`), or exactly `HOME`
    (`server/testing/retry-clock-hooks.mjs:7`). The hook for the screen
    poll rewrites two texts of `server/index.ts` and fails when a text
    changes (`server/testing/group-local-vm-hooks.mjs:120-128`). The same
    commits add other seams as optional arguments (for example
    `retryMs` of `server/bot-link/link-files.ts`). So the reference has
    two ways to change a time for a test, and a fold of a line can break
    the first. The release problem: "Tests that fail by chance, and a
    red main branch" (v0.1.77, v0.1.99).
  - What:
    1. Each time or limit that a test must shorten is a field of a typed
       config that the root gives to the part (a `Duration`), with the
       product value as its default.
    2. A test builds the part with a short value. No test changes the
       source, and no environment variable carries a time.
    3. A test that starts the whole binary uses one test config file
       that only a test build reads (P1745, item 2), with one check: its
       data folder is in a temporary folder of the test.
  - Why: a typed argument cannot point at a wrong text, and one check of
    the data folder is the same for each test.
- **P1862 (plan, step 6, with P556). A limit from the environment that is
  not valid is refused with its name.**
  - Kind: better than the reference.
  - **Problem in the reference:** `OMB_BACKGROUND_TEXT_MAX` and
    `OMB_CHECKPOINT_GIT_MAX` take a whole number from 1 to 64. Any other
    value gives the default with no log (`server/job-slots.ts:88-91`,
    `:94-98`). `OMB_CLOUD_TURN_CAP` is the same: a value it does not
    know gives the default (`server/host/cloud-turn-cap.ts:31-38`). So an
    operator who types `OMB_BACKGROUND_TEXT_MAX=100` gets 3 and is not
    told. The release problem: "One slow or stuck part blocks all the
    others" (v0.1.114, v0.1.177), because the limit is the one that
    keeps background jobs from taking the engines.
  - What: the parser of P556 reads these limits. A value out of range
    stops the start with the name, the value and the range, or, if the
    author prefers, a warning in the health report. The limit is a field
    of the config that the root gives to the job queue, not a module
    value that reads the environment when it loads.
  - Why: a wrong number must be seen. A module value that reads the
    environment at load cannot be tested with two values in one process.

### New facts for proposals that exist

- **P1677 (one reload path):** `RESTART_SECTIONS` holds `postiz` but not
  `composio` (`server/config-reload.ts:17-24`). The schema has a
  `composio` key with its `apiKey` (`server/config.ts:329`), and
  `COMPOSIO_API_KEY` wins over the file at start (`:701-702`). So a
  reload writes a new key of the connected apps into the running
  settings, while a variable can hide it at start. Whether a client made
  before the reload keeps the old key was not read. Our reload gives a
  typed result that names each held section, and a list test checks
  that each section of the settings type is "live" or "held".
- **P1745 (one typed list of variables):** the shipped server reads more
  test switches than `OMB_TEST_LOOPBACK_CLOUD`:
  `OMB_TEST_PLAN_USAGE_FILE` (`server/limit-resets.ts:354`),
  `OMB_TEST_TAILNET_STAND_IN` (`server/tailnet-listener.ts:43`, `:78`),
  `OMB_TEST_SEALED_PATH` (`server/env-path.ts:24`),
  `OMB_TEST_COOKIE_KEY` (`server/browser/cookies/sources.ts:284`), and
  `OMB_TEST_ORG_LIBRARY_KEY` and `OMB_TEST_INTERNAL_CAPABILITY_KEY`
  (`server/index.ts:12634`, `:12646`). Two stores register a close for
  the tests when `VITEST` is set (`server/message-db.ts:986`,
  `server/registry-dual.ts:362`). Item 2 of P1745 covers all of them.
- **P1745:** two new server-only names, `OMB_CLOUD_TURN_CAP` and
  `OMB_UPGRADE_PROMPTS`, are again in the hand-kept list
  (`server/bot-box/env.test.ts:14`, `:40`).
- **P556:** see P1862. `OMB_CLOUD_TURN_CAP` takes `off`, `report`, `on`,
  `report:<N>` or `on:<N>`, and a limit of the Admin wins over it except
  over `off` (`server/host/cloud-turn-cap.ts:5`, `:31-38`).

### Lines that moved

From `551b3a887f` to `3597bf62b6`:

- `server/index.ts:11583` (P553, P1082, the `features` answer) is now
  `:11563`.
- `server/index.ts:1401` (P553, `placesWorkTogether`) is now `:1405`.
- `server/index.ts:2812-2824` (P1080, the sweeps at start) is now
  `:2823-2835`.
- `server/index.ts:12181` (P1677, the SIGHUP install) is now `:12162`.
- `server/routes/bot-link.ts:67-69` (P1745) is now `:70-72`.
