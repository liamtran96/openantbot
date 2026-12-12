# Plan: Skills

The proposals from the research file
[`../research/features/skills.md`](../research/features/skills.md)
(batch 8, reference commit `83d18e3af`; updated on 2026-11-29 to commit
`238f2c67e`, the version commit of v0.1.187; updated on 2026-11-30 to commit
`fa1a92378`, after v0.1.187; updated on 2026-12-01 to commit `54a74441f`,
the tag of v0.1.190; updated on 2026-12-03 to commit `b73c43d5e`, the merge
of the release branch v0.1.192; updated on 2026-12-03 to commit
`eb9059671`, the tag of v0.1.193). Updated on 2026-12-05 to commit
`26a102f16`, the tag v0.1.195. The steps, the pull requests and the
order are in [`README.md`](README.md). The author decides each proposal.
Then it becomes a decision, a pull request or a choice, and its text leaves
this file. A path that starts with `crates/`, `docs/plan/`, `docs/research/`,
`docs/decisions.md` or `docs/comparison.md` is ours. All other paths are in
the reference project.

- **Steps:** a new step after 15 for skills (P428), 9 (P432), 10 (P429,
  P437), 12 (P433), 15 (P435), and later (P434, P436, P440, P441, P442).
- **State:** all open.
- **The main finding:** a skill is a folder with `SKILL.md`, and each turn
  gets an index of the skills that are on. A skill change that a bot asks
  for applies at once at every approval level, with a receipt and Undo
  (`server/direct-apply.ts:1-4`). The old "staged until the person
  confirms" model is still in the wire comment and the smoke test
  (`packages/phone-protocol/src/skill-request.ts:1-4`). The store is careful
  about integrity (`server/skills.ts:179-186`, `:462-491`), but a skill that
  comes in from outside gets one of three rules (`server/index.ts:13407-13409`,
  `server/skills.ts:546`, `server/imported-skills.ts:351-354`).

## Proposals

- **P428 (plan, new step after 15, `bot-core`, `bot-engine`, `bot-protocol`,
  `bot-desktop`). A step for skills.** Add a row to the part 3 table and a
  sentence to "Gaps that have no step": "Skills have no step yet: a new step
  after step 15 has the store of one bot, the skill index, `skills_list` and
  `skill_manage`, `/learn`, `/name` and the automatic review. The library,
  all bots, the department share, the GitHub import and the built-in skills
  are later." The step needs the store (step 8), the card, the receipt and
  Undo (step 10), our MCP tools (step 12) and the side job of the memory
  review (step 15). The crates: `bot-core` (module `skills`: the store, the
  format and the integrity checks), `bot-engine` (the index prompt part and
  the tools), `bot-protocol` (a card variant) and `bot-desktop`
  (`features/skills/`). Alternative: the part with no review comes right
  after step 12, and the review joins step 15.
  - Why: follows the reference, which builds the index from the bot's own
    skills and adds the review as a side job.
  - Source: `server/host/skills-library.ts:312-321`;
    `server/index.ts:13400-13466`; `server/skill-review.ts:1-5`;
    `server/side-jobs.ts:296-327`.
- **P429 (decision, steps 10 and P428, `bot-core`, new facts for P112 and
  P139 to P144). One approval rule for a skill change.** A create, an
  update and a delete that a bot asks for on its own skills apply at once,
  with a receipt and Undo, as the reference does. A card waits only where
  the reference waits: a Cloud guest turn, or a thread that is not the
  bot's own. A skill that comes in from outside arrives off until a person
  turns it on. This rule is the same for a bot import, a person import and a
  skill from this computer.
  - **Problem in the reference:** One risk has three rules. A skill that a
    bot imports is on at once (`server/index.ts:13407-13409`). A skill that
    the person imports is off (`server/skills.ts:546`). A skill from this
    computer with no warning is on for each bot
    (`server/imported-skills.ts:351-354`). The release problem: "The
    person's own engine config reaches the bots" (v0.1.104, v0.1.175).
  - Why: follows the reference for the bot's own changes. Better than the
    reference for a skill from outside: the reference has three rules for
    one risk. A bot import is on at once, a person import is off, and a
    skill from this computer with no warning is on for every bot. The
    stale "staged until confirmed" model stays in the wire comment and the
    smoke test (changelog section 6, the approval model), so our card text
    and tests must state the one rule.
  - Source: `server/direct-apply.ts:1-4`, `:17-20`;
    `server/index.ts:3037-3039`, `:10970-10978`, `:13409-13411`;
    `server/skills.ts:546`; `server/imported-skills.ts:351-354`;
    `packages/phone-protocol/src/skill-request.ts:1-4`;
    `scripts/testing/skill-approval-ui-smoke.cjs:22-50`.
- **P430 (decision, P428, `bot-core`). The store follows the reference, with
  the state in SQLite.** Keep these parts of the reference:
  - The state of a skill is outside the folder that the bot can write.
  - A hash check on each read, list and link.
  - A folder is published with one rename, and a file is written with `wx`.
  - A name that exists is refused, never written over.
  - The replay guard `appliedStageId`.

  The state of all switches goes in one table, with one rule on a read
  error: fail closed. A move between the store of a bot and the library is
  one transaction.
  - **Problem in the reference:** A crash between the archive and the
    manifest removal can lose a skill
    (`server/skills-library-migration.ts:57-60`, `:127-137`). A damaged
    switch file turns skills on in one file and off in another
    (`server/native-skill-choices.ts:19-34`; `server/skills.ts:205-206`).
    The release problem: "State lost at a restart or a crash" (v0.1.24,
    v0.1.165).
  - Why: follows the reference for the integrity checks. Better than the
    reference for the state: it has four files (the manifest, the native
    switches, the opt-outs and the choices for skills from this computer)
    with two rules. The manifest fails closed, and the native switches fail
    open. A crash between the archive and the manifest removal can lose a
    skill, and one transaction closes this gap (`AGENTS.md`).
  - Source: `server/skills.ts:179-186`, `:205-206`, `:462-491`,
    `:803-829`, `:855`, `:1150-1165`; `server/skill-folder.ts:170-197`;
    `server/native-skill-choices.ts:19-34`;
    `server/skills-library-migration.ts:57-60`, `:127-137`.
- **P431 (plan, P428 or step 12, `bot-engine`, new facts for P48). One
  budget for the whole skill index.** One byte budget for all blocks of the
  index. A cap for each description line, for example 200 bytes. When the
  index is full, it keeps the skills used most and the skills of this task,
  and it points to `skills_list` for the rest. The index stays in the
  stable half of the prompt.
  - **Problem in the reference:** The skill index has no total size: up to
    four blocks of 4,000 bytes each
    (`server/host/skills-library.ts:310-321`). It cuts by name order, so a
    skill named `zz-...` never reaches the prompt (`server/skills.ts:505`,
    `:1306-1311`). The release problem: "The size of the tool list of one
    turn" (v0.1.120, v0.1.141).
  - Why: follows the reference for the place of the index. Better than the
    reference for the size: each block has a cap of 30 skills and 4,000
    bytes, but the index has up to four blocks and no total cap (changelog
    section 5, the size of the tool list). One description can use 1,024
    characters. The reference cuts by name order, so a skill named `zz-...`
    never reaches the prompt.
  - Source: `server/skills.ts:42-43`, `:505`, `:1275-1279`, `:1306-1311`;
    `server/host/skills-library.ts:310-321`; `shared/skill-md.ts:9`;
    `server/system-prompt.ts:49-50` (the index is not in the list of
    volatile sections).
  - **Changed in v0.1.190 (commit `5c56058b7`):** the numbers of this
    proposal are now wrong. At `54a74441f` each block has a cap of 100
    skills and 32,000 bytes (`server/skills.ts:42-43`). The block of skills
    from this computer and the block of project skills use the same caps
    (`server/imported-skills.ts:542-557`). So three blocks can reach about
    96,000 bytes, plus the Skill Burger block. The release note does not
    name this change. The proposal is still needed, and its case is
    stronger: one commit made each cap 8 times larger, with no total cap.
- **P432 (plan, step 9, `bot-engine`, new facts for P61 and P103). No skill
  of the person reaches a bot unless the person turns it on.** For Claude,
  follow the reference: the isolation flags and the opt-in
  `claudeUserSkills`. The Codex driver gets the same switch. A turn never
  runs in the home folder of the person: a turn with no work folder fails
  or uses the bot folder.
  - **Problem in the reference:** Codex bots load the own skills of the
    person from `~/.codex/skills` with no switch
    (`server/imported-skills.ts:445-455`;
    `server/drivers/codex-shared-home.ts:15`). A turn with no folder runs in
    the home folder (`server/drivers/claude.ts:1003`). The release problem:
    "The person's own engine config reaches the bots" (v0.1.150, v0.1.175).
  - Why: follows the reference for Claude. Better than the reference for
    Codex: Codex bots load `~/.codex/skills`, `~/.agents/skills` and
    `/etc/codex/skills` with no switch, and the Codex homes link in the
    person's `skills` folder (changelog section 5, the person's own engine
    config reaches the bots, and section 6, "The Codex setup of the person",
    v0.1.150 and v0.1.175). The reference uses `turn.cwd ?? homedir()`, so
    the home folder can look like a project. Add this to the row "The
    person's own engine config reaches the bots" of the table "The problems
    of the reference".
  - Source: `server/imported-skills.ts:445-455`;
    `server/drivers/codex-shared-home.ts:1-5`, `:15`;
    `server/drivers/claude.ts:976-981`, `:1003`;
    `server/turn-settings.ts:15-39`.
  - **New fact from v0.1.190** (commits `9a8edf9b2`, `19250eabb`): see
    P1040. When the person's Codex login cannot be linked into the Codex
    home of the application, the turn keeps the person's own Codex home.
    The code now names a case: "A Windows file link refused without
    Developer Mode is unlinked." (`server/drivers/codex-shared-home.ts:142`,
    `:158-163`). The fallback is older than v0.1.190.
- **P433 (plan, step 12, `bot-engine`, new facts for P194 to P203).
  `skills_list` and `skill_manage` in the tool list of step 12.** Use the
  arguments and the gate of the reference. With no query, `skills_list`
  shows only names and status. With a query, it shows the best 8. The tool
  takes the bot from the turn's token, never from an argument (P194).
  - Why: follows the reference. A description is prompt content, so a list
    with no query does not show it.
  - Source: `server/drivers/agents-catalog.ts:726-766`, `:868-870`;
    `server/drivers/agents-call.ts:156-173`, `:889`;
    `server/index.ts:12716-12720`.
- **P434 (plan, later part of P428, `bot-core`). The scanner looks for
  secrets, and the hash of an imported folder covers every file.** The
  scanner adds the secret detector of the redaction module to its three
  patterns. A person import is redacted, or it is refused. The hash of an
  imported folder covers every file in it, also a file that was added
  later. A warning never blocks a skill, and the person decides.
  - **Problem in the reference:** An imported skill can carry a secret,
    because the import does not run the secret detector that exists
    (`server/skill-folder.ts:136-153`; `shared/redact.ts:96-98`). The folder
    hash covers only the files that came in, so a bot can add a file beside
    them (`server/skill-folder.ts:217-220`). The release problem: "A secret
    or an access right in the wrong place" (v0.1.101, v0.1.154).
  - Why: follows the reference for the warnings. Better than the reference:
    its scanner has no secret pattern, the import does not use the detector
    that exists, and the code names the added-file case as an open risk
    (changelog section 5, a secret in the wrong place). The copies from this
    computer already hash every file.
  - Source: `shared/skill-md.ts:125-142`; `server/skill-folder.ts:136-153`,
    `:217-220`; `shared/redact.ts:96-98`;
    `server/imported-skills.ts:128-191`.
  - **New fact from v0.1.190** (commit `8675e2cf7`): the person can import
    a skill from a folder on this computer. It is one more person import
    with no secret check and no redaction
    (`server/routes/bot-skills.ts:84-101`; `server/skill-folder.ts:58-75`
    at `54a74441f`). A hidden file such as `.env` is skipped as `hidden`
    (`electron/skill-folder-plan.mjs:22`), but a file such as
    `config/credentials.json` comes in. The release problem "A secret or
    an access right in the wrong place" repeats in v0.1.190. At
    `54a74441f` the cited lines of `server/skill-folder.ts` are `:58-75`
    (`prepareSkillFolder`) and `:139-142` (the open risk).
- **P435 (plan, step 15 or P428, `bot-core`). The automatic review is a side
  job, off by default.** Follow the reference: count the tool steps, with a
  threshold of 10 (3 to 100). One review for each bot at a time, at most 3
  changes, no tools for the review model, and a hash check before an update.
  The transcript is redacted before it goes to the review model. Our port
  adds a line to "Adapted components" in `NOTICE`, with the credit to Hermes
  Agent `agent/background_review.py` (MIT, Copyright (c) 2025 Nous
  Research).
  - **Problem in the reference:** The review gets the transcript with no
    redaction, and it can send it to the helper model
    (`server/skill-review.ts:82-142`; `server/config.ts:603-615`). The
    release problem: "A secret or an access right in the wrong place"
    (v0.1.154).
  - Why: follows the reference for the review. Better than the reference:
    the transcript is not redacted in `skill-review.ts`, and it can go to the
    helper model. The reference credits this port only in the file header.
    Its `NOTICE` credits Hermes Agent for a different file
    (`server/browser/desktop/rfb-filter.ts`).
  - Source: `server/skill-review.ts:1-5`, `:16-25`, `:82-142`, `:445-447`,
    `:501-503`; `server/config.ts:603-615`; `server/side-jobs.ts:323-326`;
    `NOTICE:103-106`.
- **P436 (decision, later, `bot-core`, new facts for P275). Only the Chief, or
  only the person, changes the skills of many bots.** The skill tools that
  change many bots go on the Chief list. In a room, a change for all bots
  always waits on a card, as the reference does.
  - **Problem in the reference:** Each bot, not only the Chief, can put a
    skill on all bots or delete a shared skill, with no card
    (`server/drivers/agents-catalog.ts:816-818`;
    `server/skills-for-all-bots.e2e.test.ts:52-56`). The release problem: "A
    secret or an access right in the wrong place" (v0.1.181) and "The
    approval model changed" (v0.1.115).
  - Why: follows the reference for the room rule. Better than the
    reference: the release note says "by asking your Chief", but the Chief
    list does not have the skill tools. A test has a bot that is not the
    Chief delete a shared skill with no card. The library, all bots and the
    department share are later, and our team is one person (D10).
  - Source: `server/drivers/agents-catalog.ts:816-818`;
    `server/skills-for-all-bots.e2e.test.ts:52-56`;
    `server/host/skills-for-all-bots-host.ts:1-6`, `:193-194`.
- **P437 (plan, step 10 and P428, `bot-desktop`, new facts for P139 to
  P144). A skill card shows its files before "Enable" works.** "Enable"
  stays disabled until the person opens the preview. The review dialog of
  the bot page shows all files of an imported folder, not only `SKILL.md`.
  - **Problem in the reference:** The person can press "Enable" and never
    open the file preview, and the card still sends the skill hash as
    "reviewed" (`src/components/PendingApproval.tsx:168`, `:273-283`). The
    release problem: none; this is a judgment call.
  - Why: better than the reference. The preview starts closed, and "Enable"
    sends the hash as "reviewed" also when the person never opened it. The
    review dialog shows only the `SKILL.md` text.
  - Source: `src/components/PendingApproval.tsx:168`, `:273-283`;
    `src/components/bot-settings/SkillsSection.tsx:286-292`.
  - **New fact from v0.1.190** (commit `8675e2cf7`): at `54a74441f` the
    review dialog is at `src/components/bot-settings/SkillsSection.tsx:290-296`,
    and it still shows only `SKILL.md`. A folder from this computer can
    bring scripts and other files, which the dialog does not show. The case
    for this proposal is stronger.
- **P438 (plan, P428, `bot-core`). `/name` and `/learn` follow the
  reference.** In the middle of a message, only words that a person typed
  run a skill. Code is ignored. `/learn` opens a turn with a fixed text and
  the person's own request, never with model output.
  - Why: follows the reference. It agrees with the rule of `AGENTS.md`:
    text that opens a turn is built from stored data.
  - Source: `shared/skill-command.ts:38-82`, `:98-107`;
    `server/skill-learn.ts:46-62`.
- **P439 (choice, P428, `bot-core`). The `SKILL.md` reader.** A hand-written
  reader with the rules of the reference: only one-line `key: value` lines,
  the name pattern, and the limits of 64 and 1,024 characters. No YAML
  crate. This chooses the "Hand-written" option of
  `docs/comparison.md:130` over `gray_matter`.
  - Why: follows the reference, which is not a YAML parser. No new
    dependency.
  - Source: `shared/skill-md.ts:7-15`, `:84-123`, `:97`.
- **P440 (plan, later, `bot-core`). The GitHub import, with the fetch rules
  of the reference.** One commit, a hash check for each blob, the token
  only to `api.github.com`, no redirect to another host, and one budget for
  requests, downloads, bytes and time.
  - Why: follows the reference. The research file lists these rules under
    "Keep as the reference does".
  - Source: `server/skill-fetch.ts:12-15`, `:96-119`, `:262-267`, `:402`.
    At `54a74441f`: `:12-16`, `:101-124`, `:268-273`, `:411`.
  - **Changed in v0.1.190** (commits `5c56058b7`, `00f7fd3a4`,
    `2c78b86e6`, `d1b5fbf84`): the budget is 320 API requests and 100
    skills (`server/skill-fetch.ts:15`, `:311-313`). A large import keeps
    the skills that came in whole (`:452-459`). P1041 adds a rule to this
    proposal.
- **P441 (plan, later, `bot-core`). The built-in skills.** A switch for each
  bot, trigger words matched on word boundaries, and a start that skips a
  broken skill. A port of `posts.html` carries its MIT (MiniMock) and ISC
  (Lucide) notices to `NOTICE`.
  - **Problem in the reference:** A built-in skill is chosen by a substring
    of the message, and one bot cannot switch it off
    (`server/skill-library.ts:78-87`, `:116-128`). The release problem:
    none; this is a judgment call.
  - Why: better than the reference. It selects a built-in skill by a
    substring of the message, and one bot cannot switch it off. A broken
    skill can stop the start, but the research did not verify whether the
    caller catches the error (research section 9).
  - Source: `server/skill-library.ts:78-87`, `:116-128`;
    `skills/social-posts/posts.html:2-32`.
- **P442 (choice, later). The row "Copy of a skill to another bot".** The
  reference planned `copySkill` (the copy arrives off, with its provenance)
  and never built it. Option a: remove the row. Option b: keep it as the
  one-person form of "all bots", a copy that arrives off.
  - Why: follows the reference, which shipped the library, all bots and the
    department share in place of the copy.
  - Source: `docs/superpowers/plans/2026-08-31-06-memory-review-loop.md:144-155`.

## Notes

- `docs/research/changelog.md` stops at v0.1.180. The note of v0.1.181
  (2026-11-25) has the item "Skills on all your bots". `MEMORY.md` asks for
  its row in section 8. This is not a proposal.

## New proposals from the update to `238f2c67e` (v0.1.187)

The research file has the changes in its section "Changes up to
`238f2c67e` (v0.1.187)". It covers the commits from `83d18e3af` to
`238f2c67e`. Each line of the reference here is at `238f2c67e`. The room
rule (P854) is in v0.1.186. The other commits are in no release yet
(v0.1.187 has no tag). The main session gives these proposals their
P-numbers.

- **P852 (plan, step 10, and P428 in "Gaps that have no step" of `docs/plan/README.md`, `bot-core`, new facts for P436). A Chief
  turns the skills of several teammates on or off in one call.** Follows
  the reference for the rule. The tool `skill_manage` gets the action
  `teammates` with 1 to 40 changes `{ bot_id, skill_name, on }`, only for a
  Chief. Each change passes the rules of a bot's own switch and the rule of
  who a Chief manages (`server/host/teammate-skills-host.ts:90-117`;
  `server/index.ts:9063-9070`; `server/peer-roster.ts:85-89`). In a room a
  card always waits (`teammate-skills-host.ts:149-150`). Undo is refused
  when a listed skill changed since, or when the Chief no longer manages a
  listed bot (`:215-238`). When the switch state of a skill is in our
  SQLite store (P430), our port writes all the switches, the receipt and
  their event in one transaction, so "all or none" needs no steps that
  turn back.
  - **Problem in the reference:** the reference turns each skill in turn,
    and when one fails it turns back the ones before. When a turn-back
    fails too, some teammates stay changed and the error names them
    (`teammate-skills-host.ts:74-87`). A crash between two steps leaves
    some skills changed with the record on disk and no receipt card
    (`:155-162`). Inferred from the code, not tested. The release problem:
    "State lost at a restart or a crash" (v0.1.24, v0.1.74).
  - New fact for P436: this is the first skill tool of the reference that
    only a Chief has (`server/drivers/agents-catalog.ts:901-907`). The
    all-bots path still has no Chief check.
- **P853 (plan, P428 in "Gaps that have no step" of `docs/plan/README.md`, its later part, `bot-core`, `bot-desktop`, with P631).
  The person removes a skill from this computer from one bot.** Follows
  the reference. One row for each bot and name in our store says that the
  skill is removed from that bot. The bot's index, its list and its native
  copy then leave the skill out. Turning the skill on again deletes the
  row. The copy for every bot is deleted only when the folder that it came
  from exists on this computer and has no `SKILL.md` any more. The source
  files are never touched (`server/imported-skills.ts:93-123`,
  `:471-500`; `server/routes/bot-skills.ts:129-141`; commits `c3227876e`,
  `78b28d3a3`).
- **P854 (plan, P428 and P286 in "Gaps that have no step" of `docs/plan/README.md`, `bot-core`). Who may write
  skills in a room.** Follows the reference (v0.1.186). On one message of
  a person in a room, the first answer may list and write skills once, and
  each bot that this answer @mentions may too, once. A bot that only a
  later answer names may not. A turn that a bot started (a team board
  turn) gives no shares. The right is taken when the turn dispatches and
  given back when it never ran (`server/agents-turn.ts:98-135`;
  `server/index.ts:9599`, `:10071`, `:10294`, `:10306`, `:10381`). The
  runtime takes the facts from stored data: the message of the person and
  the @mentions of the stored first answer. The right goes into the record
  of the turn's capability, not into a value in memory
  (`server/index.ts:10782`). This one difference is a judgment call: the
  rule of `AGENTS.md` that the runtime owns all work state asks for it, and
  no release problem names it.
- **P855 (plan, P428 in "Gaps that have no step" of `docs/plan/README.md`, and the window step of `/name`, `bot-protocol`,
  `bot-desktop`). One list of reserved command names.** The names of the
  built-in commands (`goal`, `learn`, `setup`, `burst`, `fork`, `archive`,
  `delete`, `compact`, `context`) are one list in `bot-protocol`. The
  server and the desktop read the same list. A skill whose name is on the
  list is refused when a bot or the person creates or imports it.
  - **Problem in the reference:** the server reserves four names
    (`shared/skill-command.ts:12`). The composer reserves more: it hides a
    skill with the name of a built-in that it shows, and runs the built-in
    for a whole `/compact`, `/context`, `/archive` or `/delete`
    (`src/components/Composer.tsx:349`; `src/lib/composer-commands.ts:51`;
    commit `e975031fd`). So a skill named `compact` is in the index, but
    the person cannot pick it in the menu, and `/compact` alone does not run
    it. This is a judgment call: no release problem names it.
  - **Changed in v0.1.190** (commits `e7d05507d`, `b59f722bc`): add `new`
    to the list. Unlike the four whole-text commands, `/new` takes text
    after it, so the composer takes each typed `/new` and `/new <text>`
    in a bot conversation (`src/lib/composer-commands.ts:4`, `:50-54`;
    `src/components/use-composer-thread-command.tsx:44-45`). The server
    list is still four names (`shared/skill-command.ts:12`). So a skill
    named `new` is in the index, and the person cannot run it by a typed
    command. The case for one list is stronger.
- **P856 (new facts for P429; no step of `docs/plan/README.md` names P429, so it stays with P428 in "Gaps that have no step" of `docs/plan/README.md`). The prompt of the default bot says that an
  import arrives switched off.** The sentence is "imports are local and
  arrive switched off until reviewed there" (`server/system-prompt.ts:84`,
  commit `e428b1023`). A bot's `skill_manage import` applies at once
  (`server/index.ts:13409-13411` at `83d18e3af`). So with the reference
  rules the bot can tell the person a wrong fact about a skill that it
  imported. With the one rule of P429, the sentence is true for every
  import. Our prompt text for skills comes from the same rule, not from a
  separate sentence.
- **P857 (plan, P308 in "Gaps that have no step" of `docs/plan/README.md`; only if a Local VM comes). Project
  skills on a VM.** Follows the reference. A chat API bot on a VM gets the
  block of project skills with paths in the VM and the tool to read them
  (`server/native-skills.ts:101-134`; `server/host/skills-library.ts:321-323`;
  commit `70b62c8c4`). Our `skills_list` lists the same skills as the
  index.
  - **Problem in the reference:** the bot's `skills_list` passes
    `includeVm = false` (`server/index.ts:13394`), so it does not list the
    project skills that the index of the same turn shows. Read from the
    code, not tested. This is a judgment call: no release problem names it.

## New proposals from the update to `fa1a92378` (after v0.1.187)

The research file has the changes in its section "Changes up to
`fa1a92378` (after v0.1.187)". Each line of the reference here is at
`fa1a92378` (2026-11-30). No release has these commits yet. The main
session gives these proposals their P-numbers.

- **P936 (plan, P428 in "Gaps that have no step" of `docs/plan/README.md`,
  with P430, `bot-core`). One file-name type for each write of a name
  that a bot or a model gives.** Follows the reference for the rule. A
  name part is refused when it is empty, `.` or `..`, has a control
  character or one of `<>:"|?*\`, ends in a dot or a space, is a Windows
  device name (with or without an extension), or is longer than 255 bytes
  (`server/skill-folder.ts:19-21`, `:24-29`). The reference now uses this
  one function for the import of a skill folder (`:35`) and for the file
  step of a saved Skill Burger (`server/skill-burger/executors.ts:30-32`,
  commit `74120337c`). In our port the check is the only constructor of a
  `FileName` type in `bot-core`. A function that writes a file inside a
  skill folder, or any other folder of a bot, takes a path of `FileName`
  parts. So the compiler refuses a write that skips the check.
  - **Problem in the reference:** each writer must remember to call the
    function. Before `74120337c`, the file step of a Skill Burger checked
    only that the path was inside the conversation's folder. A step that
    wrote `NUL` stored nothing, and a step that wrote `report.txt:notes`
    put the bytes in an NTFS alternate stream. The step reported both as
    written (`server/skill-burger/executors.ts:30-31`; test
    `server/skill-burger/executors.test.ts:65-79`). This is a judgment
    call: no release problem names it.
  - **Changed in v0.1.190** (commit `8675e2cf7`): the cited lines moved.
    The rule is now in `electron/skill-folder-plan.mjs`, so that the
    desktop main process uses it too: `unsafeFileNameProblem` at
    `:6-8`, `:12-15`, and its call at `:21`. `server/skill-folder.ts:13`
    exports it again. The proposal is still needed.

## New proposals from the update to `54a74441f` (v0.1.190)

The research file has the changes in its section "Changes up to
`54a74441f` (v0.1.190)". It covers the range `fa1a92378..54a74441f`.
Each line of the reference here is at `54a74441f`, the tag of v0.1.190
(2026-12-01). The main session gives these proposals their P-numbers.
The proposals that answer a release problem come first.

- **P1040 (plan, step 9 with P432, `bot-engine`, new facts for P61 and
  P103). A driver that cannot keep the person's engine setup apart refuses
  the turn, or tells the person once.** When the Codex driver cannot use
  its own Codex home, the turn stops with a typed refusal
  (`AGENTS.md`). The person can allow, one time, that the turn uses their
  own Codex home. The window shows that choice, not only the log.
  - **Problem in the reference:** when the person's Codex login cannot be
    linked into the Codex home of the application, the turn runs in the
    person's own Codex home. Their `AGENTS.md`, their skills and their
    chat history then reach the bot. Only the log says so
    (`server/drivers/codex-shared-home.ts:152`, `:158-163`). The code
    names the case: "A Windows file link refused without Developer Mode is
    unlinked." (`:142`). The driver does not use the returned placement
    (`server/drivers/codex.ts:435`). Commit `19250eabb` moved the notice
    from the chat to the log, because it came again at each start. The
    fallback itself is older than v0.1.190. The release problem: "The
    person's own engine config reaches the bots" (v0.1.104, v0.1.170,
    v0.1.175). The v0.1.175 rule "Codex bots no longer load your own
    `AGENTS.md`" does not hold in this case.
  - Why: better than the reference. P432 asks for a switch for the
    person's Codex skills. This proposal closes the fallback that skips
    that switch.
  - Source: `server/drivers/codex-shared-home.ts:1-5`, `:24`, `:141-169`;
    `server/drivers/codex.ts:435`; commits `9a8edf9b2`, `19250eabb`.
- **P1041 (plan, later with P440, `bot-core`). An import that stops early
  keeps what came in and names what it left out.** Our GitHub import
  returns a typed result: the skills that came in, and a count with a
  reason for the skills that it left out (the skill cap, the request
  budget, the download or byte budget, or a GitHub rate limit). The window
  shows that line. A GitHub rate limit also keeps the skills that came in
  whole before it.
  - **Problem in the reference:** a large import now keeps the skills
    that came in whole, but it does not say that it stopped. The route
    returns only the installed skills and the install errors, so a cut
    import looks complete (`server/skill-fetch.ts:355`, `:452-459`;
    `server/routes/bot-skills.ts:107-112`; commit `2c78b86e6`). A GitHub
    rate limit is not a budget error (`server/skill-fetch.ts:254-259`).
    During the search it ends the search with fewer skills and no message
    (`:362-364`, `:380-382`). During a download it loses each skill of the
    import (`:456-457`), except for a direct link to one `SKILL.md`
    (`:475-480`). This was true before v0.1.190. Read from the code, not
    run. The release problem:
    "The same work done two times, or lost" (for example v0.1.178, "a
    hand-off whose file went missing is still delivered"). The fit is
    partial: the skills that are left out stay in GitHub.
  - Why: better than the reference. The person learns which part of a
    collection did not come in.
  - Source: `server/skill-fetch.ts:13-15`, `:18-19`, `:311-313`,
    `:352-355`, `:452-459`; `server/routes/bot-skills.ts:107-112`; test
    `server/skill-fetch.test.ts:380-389`.
- **P1042 (plan, with P440 (the import of a skill) and the window of P428, later,
  `bot-core`, `bot-desktop`). The import of a folder on this computer
  follows the reference, with one way to open a file on each system.**
  Follow the reference for the rules: a picker that only the local window
  can open, the plan and the limits of a GitHub import, a check of each
  file after the open, an upload of relative paths only, and the same
  checks again on the server. The skill arrives off. The errors are codes
  that the window words (`electron/folder-pickers.mjs:18-27`;
  `electron/skill-folder-import.mjs:36-83`;
  `server/routes/bot-skills.ts:84-101`; `shared/skill-import.ts:62-65`).
  Our port opens each file relative to a held handle of its folder, with
  no link followed, in one code path for each system. A test runs it on
  macOS, Linux and Windows. A crate such as `cap-std` can do this (its
  license to check with `cargo deny`).
  - **Problem in the reference:** the code opens a file in three ways. On
    macOS it uses the raw number `0x20000000`, because Node does not have
    the flag. On Linux it reads `/proc/self/fd`. Where Node has no
    `O_NOFOLLOW`, it uses no flag, and only the real path, device and
    inode checks guard the open (`electron/skill-folder-import.mjs:8-11`,
    `:16`). Which system has no flag was not verified. The release
    problem: none; this is a judgment call. The nearest theme is
    "Process control on Windows", which is about behaviour that differs
    on one system.
  - Why: follows the reference for the flow. Better than the reference
    for the open: one path on each system is easier to test.
  - Source: `electron/skill-folder-import.mjs:7-33`, `:36-83`;
    `electron/skill-folder-plan.mjs:2`, `:32-79`;
    `server/routes/bot-skills.ts:20-29`, `:84-101`.
- **P1043 (plan, the window of P428, later, `bot-desktop`). The result of an
  import stays with the bot that it was for.** When the person selects
  another bot during an import, the window keeps the result. It shows the
  result when the person comes back to that bot, or it shows a notice that
  names the bot.
  - **Problem in the reference:** when the person selects another bot,
    the window drops the result and the error. The server import does not
    stop, so the skill arrives (off) on the first bot, and the person does
    not see that it came or why it failed
    (`src/components/bot-settings/SkillsSection.tsx:336-343`, `:360`,
    `:370`; commit `ce651c0c4`). The skill is off, so the bot is not
    changed. The release problem: none; this is a judgment call.
  - Why: better than the reference. The person sees the result of each
    import.
  - Source: `src/components/bot-settings/SkillsSection.tsx:328-377`; test
    `src/components/bot-settings/skill-import.dom.test.ts`.
- **P1044 (plan, the library of P428, later, `bot-desktop`). A pick of many
  files names each file that it left out.** Follow the reference: each
  chosen file is one paste import, and nothing is fetched. Our window names
  each file that it did not send, with the reason ("not a text file"), and
  each file that the server refused.
  - **Problem in the reference:** a file with another extension is dropped
    with no message (`src/lib/skill-files.ts:5-7`). Only three failures
    are named, then "…" (`src/components/SkillsSection.tsx:239`). The
    release problem: none; this is a judgment call.
  - Why: follows the reference for the import. Better than the reference
    for the message.
  - Source: `src/lib/skill-files.ts:1-7`;
    `src/components/SkillsSection.tsx:187-196`, `:217-247`, `:405-417`;
    `server/routes/bot-skills.ts:199-217`.
- **P1045 (plan, with P441, later, `bot-core`, new facts for P441). A
  built-in skill names the tools that it needs.** The manifest of a
  built-in skill lists the tools that it needs. The server leaves the skill
  out of a turn that does not have them (a capability flag, `AGENTS.md`).
  The text of a skill names a capability, not a vendor model.
  - **Problem in the reference:** the new skill `animated-avatar` needs
    `generate_image` but declares no capability, so a bot with no image
    tool also gets the whole text when a trigger term matches
    (`skills/animated-avatar/manifest.json:6-17`). The text names a vendor
    model: "GIF generation requires an OpenAI GPT-Image-2.6 model
    (Sunburst or Flare)" (`skills/animated-avatar/SKILL.md:20`). The
    server does not check this, so the text goes out of date when the
    model list changes. The trigger terms are English only
    (`manifest.json:7-16`). Commit `2f1c8275d`, not in the release note.
    The release problem: none; this is a judgment call.
  - Why: better than the reference. A bot gets only the skills that it can
    use.
  - Source: `skills/animated-avatar/manifest.json:1-18`;
    `skills/animated-avatar/SKILL.md:1-20`;
    `server/skill-library.ts:116-128`.

## New proposals from the update to `b73c43d5e` (v0.1.192)

The research file has the changes in its section "Changes up to
`b73c43d5e` (v0.1.192)". It covers the range `54a74441f..b73c43d5e`. Each
line of the reference here is at `b73c43d5e` (2026-12-02, the merge of the
release branch v0.1.192). No release note of v0.1.192 was read:
`announcements/releases.json` stops at 0.1.187. The three-mode
setting itself (P1240) is in [`team-structure.md`](team-structure.md),
beside P823.

- **P1237 (plan, with P436 and P852, later, `bot-core`). One person setting
  covers each path by which a bot changes the skills of other bots.** The
  setting of P1240 (`apply`, `ask`, `off`) gates the switch of teammates'
  skills and also a write of a skill for all bots: create, import, update
  and delete with `all_bots`. In our port both paths call one check in
  `bot-core` before they apply, and both give the same typed refusal.
  - **Problem in the reference:** the person sets `teammateSkills` to
    `off` or `ask`, but a bot can still put a new skill, on, onto each bot
    of the person, at once. The route sends only the action `teammates`
    to the host that reads the setting. The path for all bots runs next
    and does not read it (`server/index.ts:13381` at `68e42e6e61`;
    `server/host/skills-for-all-bots-host.ts:185-194`). The refusal of
    `off` says "Changing other bots' skills is turned off on this server"
    (`server/config-switches.ts:17`). The release problem: "The approval
    model changed" (section 6: "Changes of a bot to itself stop asking",
    v0.1.99, v0.1.115). The person's choice works on one of two paths. No
    release text yet (v0.1.192). Read from the code, not run.
  - Why: better than the reference. The person makes one choice, and it
    holds for each change of another bot's skills.
  - Options:
    - (a) One setting for both paths, as above.
    - (b) Follow the reference: the setting gates only the switch of
      teammates' skills, and P436 decides who may write skills for all
      bots.
  - Source: `server/index.ts:13381` (at `68e42e6e61`);
    `server/host/skills-for-all-bots-host.ts:65-71`, `:185-194`;
    `server/config-switches.ts:8-17`;
    `server/app-settings/registry-config.ts:106`.

## New facts at `b73c43d5e` for proposals that exist

- **P852.** The reference added the server setting `teammateSkills`
  (commit `801c1ff7f`). With `ask`, each change of teammates' skills waits
  on the card at each approval level. With `off`, the call is refused and
  the action is not in the Chief's tool list
  (`server/host/teammate-skills-host.ts:152-159`;
  `server/drivers/agents-catalog.ts:901-911`). P1240 of
  [`team-structure.md`](team-structure.md) proposes to follow it. The cites
  of P852 move: `teammate-skills-host.ts:90-117` → `:95-122`, `:149-150` →
  `:156-159`, `:215-238` → `:224-247`, `:74-87` → `:79-92`, `:155-162` →
  `:164-171`. `server/drivers/agents-catalog.ts:901-907` is now the
  function `withoutTeammates`, which a Chief also gets when the setting is
  `off` (`:908-909`).
- **P436.** The setting of P852 does not cover the path for all bots
  (P1237). So in the reference a Chief, or any bot, still writes a skill for
  all bots with no card where `appliesDirectly` allows it
  (`server/host/skills-for-all-bots-host.ts:193-194`).
- **P936 (the file name rule of `74120337c`).** Its cites of
  `server/skill-burger/executors.ts` move by +2 (`9c1c3062a`):
  `:30-32` → `:32-34`, `:30-31` → `:32-33`. At `68e42e6e61` they move by
  +1 more (`9c201caf8e`): `:33-35`, `:33-34`.
- **P854.** `server/agents-turn.ts:98-135` →
  `:101-138`.
- The cap of 512 bots on the log of omitted index skills
  (`server/skills.ts:44`, `:1287`, commit `fed50f025`) changes no
  proposal.

## New proposals from the update to `eb9059671` (v0.1.193)

No new proposal. The update gives only new facts (see the next section).

## New facts at `eb9059671` for proposals that exist

The update to `eb9059671` (the tag v0.1.193, 2026-12-03) gives no new
proposal for skills. The research file has the facts in its section
"Changes up to `eb9059671` (v0.1.193)". Each line of the reference here is
at `eb9059671`.

- **P428 (the department share, a later part).** On a Team Cloud the
  reference now compares the audience of each bot widened by the people of
  its department (`81bd2fee98`; `server/host/skills-library.ts:136-150`;
  `server/department-access.ts:108-116`). A hidden bot and the default bot
  of a person are not widened (`server/department-access.ts:62`). So a
  skill of a default bot that is shared with "admins" only is now skipped
  for a teammate that is shared with "admins" only. Before, the share went
  through. Off a Team Cloud nothing changes (`:28-30`). Our team is one
  person (D10), and the department share is a later part of P428, so this
  changes no step now. When the department share comes, its audience
  check must use the same audience function as the rule that bots reach
  each other only with the same audience. The reference states that rule
  in `server/department-access.ts:7-9`.
- **P436.** No change. `81bd2fee98` does not change who may write a skill
  for all bots.

## New proposals from the update to `26a102f16` (v0.1.195)

The research file has the changes in its section "Changes up to
`26a102f16` (v0.1.195)". It covers the range `eb9059671..26a102f16`.
Each line of the reference here is at `26a102f16`, the tag v0.1.195. The
first four proposals are P1459 to P1462. All four are for the library, which is a later part of P428.
A second reader read commit `c9de4d9379` (a rule for a task goes into
the skill of that task). Its proposals are P1463 to P1465.

- **P1459 (plan, the library of P428, later, `bot-core`). A skill has a
  stable id, and each record refers to the id.** The skill row has an id
  that never changes and a name that can change. Each assignment, opt-out,
  share note and saved-step reference stores the id. A rename changes one
  column of one row, and writes its event in the same transaction
  (`AGENTS.md`).
  - **Problem in the reference:** after a crash in a rename, a bot can
    lose every library skill. The name is in the index, the folder, four
    library files, the opt-out file of each bot and each bot's
    assignments, so a rename needs a recovery record
    (`server/skill-library.ts:587-618`, `:725-732`;
    `server/skill-rename-recovery.ts:11-34`). If the person or a bot
    changes an opt-out or an assignment before the replay, the replay
    refuses (`server/skill-rename-recovery.ts:119`, `:127-129`). Then
    every library skill is hidden from every bot
    (`server/skill-library.ts:411`). The release problem: "State lost at
    a restart or a crash" (v0.1.24, v0.1.165). The record itself came with
    two fixes inside the v0.1.194 window (`f8d8258536`, `d23547a3bd`),
    before any release had the rename. The release note of v0.1.194 says
    only "Shared skills can be renamed, and their assignments follow."
  - Why: better than the reference. One row change needs no recovery
    record, no replay and no snapshot of other files.
  - Options:
    - (a) A stable id, as above.
    - (b) Follow the reference: names everywhere, and a rename command
      that changes every row with the name in one SQLite transaction.
      Without the files, this also needs no recovery record.
  - Source: `server/skill-library.ts:558-618`, `:658-771`;
    `server/skill-rename-recovery.ts:11-34`, `:101-147`.
- **P1460 (plan, the library of P428 and the Undo of step 10, later,
  `bot-core`). The rename and its Undo are one runtime command, with one
  audience check and typed refusals.** The command `rename_skill` checks
  the hash that the caller read, the source of the skill, its state and the
  audience, in one function. It writes the rename, the receipt card and
  the event in one transaction. The Undo is the same command with the
  names swapped, so it runs the same checks. Each refusal is a typed value:
  `Stale`, `NameTaken`, `NotLearned`, `Off`, `WiderAudience { bots }`.
  - **Problem in the reference:** the audience check is written two
    times, once for the rename and once for its Undo
    (`server/host/skills-library.ts:325-331`, `:563-570`). Before
    `62deaf13d2` the Undo had no check. That gap was fixed inside the
    v0.1.194 window, so no release had it. It shows the risk of a check
    that must be written again on each path. The card is
    written after the rename, and the "undone" mark after the Undo, each in
    a separate write (`:348-363`, `:580`). A crash between them leaves a
    rename with no card, or a card that still offers Undo. The release
    problem: "A secret or an access right in the wrong place" (v0.1.113,
    v0.1.192) and "The same work done two times, or lost" (v0.1.150).
  - Why: better than the reference. A check that is one function cannot
    be missing on the inverse path. One transaction keeps the card and the
    rename together.
  - Source: `server/host/skills-library.ts:312-367`, `:493-499`,
    `:554-582`; `server/routes/bot-skills.ts:224-248`;
    `server/skill-request-card.ts:23-30`.
- **P1461 (plan, the library of P428, later, `bot-core`). The switch-off of
  the library is one transaction, not a sweep at each start.** The
  migration into the library keeps the bot's own skill row and marks it
  "moved". The switch-off of the library clears the mark in one
  transaction with its event. A skill that the person deleted has the
  state "deleted" in its row, so nothing can bring it back. A skill that
  had no own row before the library stays unserved.
  - **Problem in the reference:** the rollback is a sweep at each start
    while the flag is off (`server/index.ts:2826`;
    `server/skills-library-migration.ts:450-457`). It needed two fixes in
    the same release. The first version also served library skills that
    were assigned while the library was off (`4fd355efc7`, then
    `dc396a9e19`, `:430-432`). It put back skills that the person deleted
    at each start (then `5a1ce0d900`, `:251-276`). The record of restored
    slots counts as empty when it cannot be read, and a failed write only
    logs, so a deleted skill can come back (`:261-263`, `:273-275`). A
    crash between the folder rename and the manifest write leaves a
    folder with no entry, and each later start skips that skill as "a
    private skill with this name is already in place" (`:359-362`,
    `:405-407`). The first two fixes came inside the v0.1.194 window, so
    they are a change of direction within one release, not across
    releases. The lost slot record and the orphan folder exist at the
    tag. The release problem: "State lost at a restart or a crash"
    (v0.1.24, v0.1.165). The churn is like the theme "A feature added,
    then removed or reversed" (section 6), on a smaller scale.
  - Why: better than the reference. One transaction has no crash window
    and no record of what a sweep already did.
  - Options:
    - (a) One transaction at the switch-off, as above.
    - (b) Follow the reference: a sweep at each start, with the state of
      each slot in the store.
  - Source: `server/skills-library-migration.ts:251-296`, `:343-457`;
    `server/index.ts:2814-2826`.
- **P1462 (plan, the library of P428, later, `bot-core`, `bot-cli`). A
  rename that cannot finish gives a typed state, and hides nothing
  else.** With P1459 or P1461 there is no recovery record. If a record of any
  kind stays, the runtime reports it as a typed state that the window
  shows, with the skill name. Only the skills in the record wait. The
  start wiring in `bot-cli` is one call to `bot-core`.
  - **Problem in the reference:** while a rename record cannot be
    replayed, every library skill is hidden from every bot: the list is
    empty and a file read gives nothing
    (`server/skill-library.ts:411`, `:507`). The replay stops when the
    person or a bot changed a reference file or an assignment after the
    record (`server/skill-rename-recovery.ts:119`, `:127-129`). The start
    writes one log line and goes on (`server/index.ts:2823-2825`). The
    library start wiring is two lines of about 600 characters, joined to
    stay under a line ratchet (`server/index.ts:2816`, `:2826`; commits
    `e3e77629aa`, `3cdbb44331`). The release problem: "A turn or a wait
    that does not end" (v0.1.71, v0.1.151): the library stays closed until
    a person repairs the files by hand. The wiring part is a judgment
    call: no release problem names it. Section 7 of `changelog.md` has
    the row "The composition root grows".
  - Why: better than the reference. A typed state tells the person what
    waits. One call keeps the composition root free of logic
    (`AGENTS.md`).
  - Source: `server/skill-library.ts:252-270`, `:411`, `:507`;
    `server/skill-rename-recovery.ts:101-147`;
    `server/index.ts:2814-2826`.

- **P1463 (plan, P428, later, `bot-core`). A rule for how to do a task goes
  into that task's skill, with a `patch` action.** The bot records a
  lasting rule of the person in the same turn: a patch of its own learned
  skill for that task, or a new skill when none covers it. A patch is one
  exact, unique replacement, checked again as a whole skill of the same
  name, and staged as an update, so the update rules apply. A create for
  the task of a skill with the person's rules is refused, with a pointer to
  a patch. The index lists learned skills first, with the rule to follow
  their format.
  - Follows the reference (`server/skill-patch.ts:29-70`, `:72-112`;
    `server/skills-index.ts:13-15`, `:34`; `server/system-prompt.ts:338-342`).
  - **Problem in the reference:** a patch reads the skill text when the
    request comes (`server/skill-patch.ts:61`, called at
    `server/index.ts:13374`). The route then awaits two calls before it
    stages the update (`server/index.ts:13379`, `:13381`). Staging checks
    only that the stored file matches its own reviewed digest
    (`server/skills.ts:1041`). It does not check the text that the patch
    read. So two patches of one skill from two threads can both apply,
    and the second removes the change of the first. The lead read this
    from the code at `26a102f16` and did not run it. No test covers it.
    The release problem: "The same work done or delivered two times, or
    lost" (section 5), here in v0.1.194.
  - Our rule: the patch carries the hash of the text that it read. The
    store refuses the patch with a typed conflict when the file changed
    since.
  - Tests: a patch with no match, with two matches, with a rename, and two
    patches from the same base.
- **P1464 (plan, P428 with P436, later, `bot-core`). Only a turn that the
  owner drove writes the mark of the person's rules.**
  - **Problem in the reference:** a guest's conversation on a Cloud can now
    change the owner's bot. The bot's own skill writes apply at once there
    (`server/direct-apply.ts:25-27`, `server/index.ts:13382`), and a skill
    with the mark overrides the reply habits in each later turn of the
    owner (`server/skills-index.ts:13-15`). Only the prompt says "Only the
    person's own words in this conversation set one"
    (`server/system-prompt.ts:340`). The model can also write `source:
    person-rule` in the frontmatter, and the server keeps it
    (`server/skill-patch.ts:9-11`). The release problems: "A secret or an
    access right in the wrong place" (section 5, v0.1.113 "Web pages no
    longer get owner access") and "The approval model changed" (section
    6), here in v0.1.194.
  - Our rule: the server sets the mark from the turn record (a turn that
    the owner drove, in the owner's own conversation), and strips a
    `source: person-rule` line that the model wrote. A skill write in a
    turn that the owner did not drive waits for the owner, as the other
    changes of that turn do.
  - Tests: a guest turn stages a skill write and the index does not change.
    A create with `source: person-rule` in its text and no flag is saved
    with no mark.
- **P1465 (plan, P435, later, `bot-core`). The automatic review may only add
  a note to a skill with the person's rules.** The review never rewrites a
  skill with the mark, or one that the bot changed in the reviewed
  conversation. It may add one line under "## Review notes". A review
  create for the task of a marked skill becomes a note. A turn in which the
  bot changed a skill does not count toward the next review.
  - Follows the reference (`server/skill-review.ts:67-84`, `:325-355`,
    `:585`).
  - Each note is a separate journal row with its own Undo, so the person
    can remove one note and keep the rest. A judgment call: no release
    problem names it.

## New facts at `26a102f16` for proposals that exist

Each line of the reference here is at `26a102f16`. No proposal of this
file is overtaken by v0.1.195.

- **P855.** The server list of reserved names now has six names: `goal`,
  `learn`, `setup`, `burst`, `btw` and `byb` (`shared/skill-command.ts:12`,
  commit `5ad6223a86`, v0.1.194). The case for one list is the same: the
  composer list was not read in this update (backend only).
- **P430.** The crash gap of the migration stays while the flag is on.
  The cites move: `server/skills-library-migration.ts:57-60` → `:96-99`,
  `:127-137` → `:170-180`. When the person turns the flag off, the
  rollback puts the folder back from the archive (`:384-393`). The rename
  and the rollback add more files with their own crash rules (P1459, P1461).
  This makes the case for one transaction stronger.
- **P428.** Its cites move: `server/host/skills-library.ts:312-321` →
  `:380-395`; `server/side-jobs.ts:296-327` → `:309-358`. The library
  now has a rename and a rollback (P1459 to P1462).
- **P431.** `server/host/skills-library.ts:310-321` → `:380-395`.
  `c9de4d9379` moved the index text of the bot's own skills to
  `server/skills-index.ts` (`:27`). P1463 to P1465 and items 13 to 20 of the
  research file have the lines of that commit.
- **P435.** `server/side-jobs.ts:323-326` → `:352-357` (the helper path).
- **P441.** `server/skill-library.ts:78-87` → `:79-88`, `:116-128` →
  `:117-129`. The rules did not change.
- **P1237.** `server/index.ts:13381` is still the path for all bots
  (`importedSkillRequest`). The `teammates` dispatch is now at `:13379`,
  and the new `rename` dispatch is at `:13380` (lines at `68e42e6e61`). The finding did not
  change.
- **P1040.** At `26a102f16` the Codex driver calls `linkSharedCodexHome`
  at `server/drivers/codex.ts:241`, `:369` and `:1432`. No call uses the
  return value. The cite `:435` was not mapped to one of them.
- The Antigravity staging folder moved to
  `<profile>/antigravity-acp/omb-skills/<sha256>/`
  (`server/drivers/antigravity-profile-paths.ts:7-9`, commit
  `8c372723c1`). It still throws a plain `Error` into the turn
  (`:23`), and the server still sends `skillFiles` only for the driver
  kind `antigravityAgent` (`server/host/skills-library.ts:409`). This
  changes no proposal.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The research file has the section "Changes up to `68e42e6e61`
(v0.1.198)". Each line of the reference here is at `68e42e6e61`. The use
count is part of the library, which is a later part of P428. The main
session gives the P-numbers. P1609 of [`chat-ui.md`](chat-ui.md) refines
P429 for a skill that holds a program.

- **P1617 (plan, the library of P428, later, `bot-core`). A use of a skill
  is a row of the store.** The row is (turn, bot, skill id), with a unique
  key. The runtime writes it in the same transaction as the end event of
  the turn. The count is a query. A skill id, not a name, keys the row
  (P1459), so a rename keeps the count and a new skill with an old name
  starts at 0.
  - **Problem in the reference:** the count is one JSON file. The server
    reads, changes and writes it after the turn, from a deferred callback.
    A map in memory stops double counts
    (`server/host/skill-usage-host.ts:16-31`, `server/skill-usage.ts:47-60`).
    A damaged file drops each later use with no log
    (`skill-usage.ts:31`, `:34`, `:51`). A turn with no `turn.completed`
    counts nothing. Two of the three renames leave the count under the old
    name (`server/host/skills-library.ts:337`, `:571`). Only
    `server/routes/bot-skills.ts:250` moves it. The release problems:
    "The same work done or delivered two times, or lost" (v0.1.186 "a
    result the store couldn't save is kept and retried") and "State lost
    at a restart or a crash" (v0.1.24).
  - Options:
    - (a) Follow the reference: one JSON file.
    - (b) This proposal: rows in the store.
- **P1618 (plan, the library of P428, later, `bot-engine`, `bot-core`). A
  use comes from a typed fact, not from text in a tool input.** The driver
  reports "skill X loaded" when it serves the file, or when the skill tool
  of the engine names the skill in its typed argument. A capability flag
  says which engines report it. A Skill Burger run counts only for a
  library skill id, and only when the run reaches its first step.
  - **Problem in the reference:** the count matches each string of the
    stored tool input, also a cut preview, against the path
    `<library>/skills/<name>/skill.md` or a skill name
    (`server/skill-usage.ts:88-109`, `server/skill-usage.test.ts:45-55`).
    Any string of a `skill` call that equals a name counts
    (`skill-usage.ts:96-100`). A run counts before it runs, and for any
    skill of the bot with that name (`server/skill-burger/runs.ts:130`,
    `:134`). The release problem: "Usage and cost numbers corrected"
    (v0.1.90, v0.1.193). A judgment call in part: those releases are about
    tokens and money, not skill counts.

## New facts at `68e42e6e61` for proposals that exist

- **P1459.** `usage.json` is one more record keyed by the skill name
  (`server/skill-usage.ts:12-20`). Only the `PATCH` rename moves it
  (`server/routes/bot-skills.ts:250`). The rename of `skill_manage` and
  the Undo of a rename do not (`server/host/skills-library.ts:337`,
  `:571`). A retired name passes its count to a new skill with the same
  name. This makes the case for a stable id stronger.
- **P1460.** Its cite `server/routes/bot-skills.ts:224-248` is now
  `:227-252`.
- **P1042, P1044.** The cite `server/routes/bot-skills.ts:199-217` is now
  `:201-219`.
- **P429.** At `68e42e6e61` a bot's own skill can hold a program that
  `run_workflow` runs. The rule of P429 then lets a bot write and run a
  program with no card. P1609 of [`chat-ui.md`](chat-ui.md) is the change.

## Update to `68e42e6e61` (v0.1.198), batch 23

The research file has the section "Changes up to `68e42e6e61`
(v0.1.198), batch 23". Each line of the reference here is at
`68e42e6e61`. This update corrected the `server/index.ts` lines of P1463,
P1464 and P1237 (-1) and the `executors.ts` lines of P936. The main
session gives the P-numbers.

- **P1661 (plan, the library of P428, later, `bot-core`). A list of
  opt-outs that cannot be read stops the switch, and is not written
  over.** A failed read of the list of a bot gives a typed error. The
  bot keeps its skills for every bot for that turn, and the person sees
  one notice. A switch of one skill for that bot refuses with the same
  typed error until the person repairs or resets the list. The runtime
  writes a new list only from a list that it read.
  - **Problem in the reference:** a list that cannot be parsed counts as
    empty, with one log line (`server/skill-library.ts:342`, `:348`).
    The next switch of one skill reads that empty list, adds one name,
    and writes it over the damaged file (`:351-361`). So the earlier
    opt-outs of the bot are lost, and each skill for every bot is on
    again. The log says so (`:326`). The test
    `server/routes/bot-skills.test.ts:490` covers only the read of a
    damaged or unreadable list. No test covers the switch after it. The
    release problem: "A file written over after a failed read" (section 5
    of `changelog.md`: v0.1.103, v0.1.151, v0.1.190). A judgment call in
    part: those releases are about routines, keys and logins, not this
    list. The reference chose the overwrite on purpose in `3256001d2e`
    (v0.1.154, "a damaged skill switch file never stops a bot"). The
    trade-off: option (b) blocks the switch of a skill until the person
    repairs the list, which that commit removed.
  - Options:
    - (a) Follow the reference: an empty list, then a write over.
    - (b) This proposal: a typed error, and no write over.
  - Tests: a damaged list, then a switch of one skill, keeps the damaged
    bytes and gives the typed error.

## Update to `741b0e8684` (after v0.1.198)

The research file has the section "Changes up to `741b0e8684` (after
v0.1.198)". Each line of the reference here is at `741b0e8684`. The
commits are `3541e318b8`, `5d3c56774d`, `2d13d4193d`, `482be8c488` and
`258bb4dfda`. No tag holds them yet.

### New proposals

- **P1689 (plan, the scanner of P434, later part of P428, `bot-protocol`,
  `bot-core`). A scan warning is a typed code from the start.** The
  scanner gives an enum: a long encoded run, a download piped into a
  shell, a hidden control character, and (P434) a secret. The store
  keeps the enum and the path of the file. Text for the person comes from
  the desktop. Text for the model comes from one function in `bot-core`.
  - Why: follows the reference. Its scanner now gives codes
    (`shared/skill-md.ts:126-134`, `:141-151`), and the card no longer
    puts English text in a subtitle (`server/skill-request-card.ts:11-31`).
    We start with the enum, so we have no old sentences to parse. The
    reference must keep a parser for old English sentences
    (`shared/skill-md.ts:184-194`), and two warnings are still English
    when they are made (`server/imported-skills.ts:389`).
  - Tests: each pattern gives its code. A warning in a side file keeps its
    path. The model text names each code.
- **P1690 (plan, P434, later part of P428, `bot-core`). A skill that is on
  because "the scan found nothing" is scanned again when the scanner
  changes.** Each stored scan keeps the version of the scanner. When the
  version is older than the current one, the runtime scans the files
  again before the next turn that loads the skill. A new warning takes the
  skill off until the person turns it on, and the person sees one notice.
  - **Problem in the reference:** a skill from this computer with no
    warning is on for every bot (`server/imported-skills.ts:351-354`).
    The warnings come only from the scan when the skill is brought in
    (`server/setup-import.ts:414`). Commit `5d3c56774d` made the scanner
    find a cut base64 run (`shared/skill-md.ts:144`), because the move
    import turned such a skill on. A skill brought in before that commit
    keeps no warning and stays on. This is derived from the code. The
    release problem: "The approval model changed" (section 5 of
    `changelog.md`): here the approval is "no warning", and the meaning
    of "no warning" changed under a stored approval.
  - Options: (a) follow the reference: scan one time. (b) This proposal.
  - Tests: a skill scanned with version 1 and on. The scanner goes to
    version 2 and finds a pattern. The next turn does not load the skill.
- **P1691 (plan, P428, later, `bot-core`). A paused run is a row with a
  state, not a file that a resume takes away.** A paused run is a row in
  the store with the state `paused`. A resume changes the state to
  `resuming` and writes its event in one transaction. A check that fails
  for a passing reason sets the state back to `paused` in one
  transaction. A revoked skill sets `ended`.
  - **Problem in the reference:** the resume takes the run first: it
    renames the file aside and deletes it
    (`server/skill-burger/script/state.ts:79-96`). Since `2d13d4193d` it
    checks the skill after that, and on a passing error it saves the run
    again (`server/skill-burger/runs.ts:145-158`;
    `server/skill-burger/script/state.ts:73-77`). A crash between the
    take and the save loses the paused run. This is derived from the code;
    no test covers it. The release problem: "State lost at a restart or a
    crash" (section 5 of `changelog.md`).
  - Why: follows the reference for the check: a revoked skill ends the
    run, and a broken script keeps it waiting
    (`server/skill-burger/script/burger.test.ts`, "never resumes a paused
    run once the bot no longer has the skill"). Better: our rule "one
    transaction for a row and its event" (`AGENTS.md`) closes the gap.
  - Tests: a fake store fails after the take. The run is still `paused`.
- **P1692 (plan, P435, later, `bot-core`). The person can ask for a review
  of one conversation.** Follow the reference: a built-in command
  `/refine [focus]` and a menu item. The request goes through the same
  refusals as a message and the same write path as the automatic review.
  A resend with the same send id starts no second review. A request while
  a review runs waits for it. The focus is at most 500 characters and is
  marked as data in the prompt. The lookups (list, read, search, at most
  4) and the `patch` answer also follow the reference.
  - Why: follows the reference (`server/routes/bot-messages.ts:352-370`,
    `:583-599`; `server/skill-review.ts:46`, `:297`, `:396`, `:405-430`,
    `:861`; `shared/skill-command.ts:12`). All lookups share one time
    limit (`server/skill-review.ts:708`), so the review ends.
  - Our port credits Hermes Agent (MIT, Copyright (c) 2025 Nous Research)
    for the review cadence and the routine rule, as the headers of
    `server/review-signals.ts:1-3` and `server/routine-review-gate.ts:1-3`
    do, in "Adapted components" of `NOTICE`.
  - Tests: as `server/skill-review-now.test.ts` (12 cases).
- **P1693 (plan, P435, later, `bot-core`, `bot-protocol`). A review request
  answers at once, and its result comes as an event.** The route answers
  202 with the id of the review. The result (applied, nothing, refused,
  failed) comes as a runtime event and as a line in the chat.
  - **Problem in the reference:** `POST /api/bots/:id/skill-review`
    awaits the whole review when it is not queued
    (`server/routes/bot-messages.ts:598`). The review can take up to 3
    minutes (`server/skill-review.ts:25`, `:708`). So one HTTP request
    can stay open for 3 minutes, and a client that gives up sooner gets
    no result from the route. The release problem: "A turn or a wait that
    does not end" (section 5 of `changelog.md`). A judgment call in part:
    this wait does end, after 3 minutes.
  - Options: (a) follow the reference: the route waits. (b) This
    proposal.
  - Tests: the route answers before the fake engine answers. The event
    comes after.
- **P1694 (decision, P435, later, `bot-core`). A review of an unattended
  conversation only proposes.** Follow the reference: a review of a
  routine conversation makes a card for the person and never applies a
  change itself. We use the same rule for every conversation that no
  person watches.
  - Why: the reference states it as a security invariant: a routine runs
    with no one watching and can carry outside text
    (`server/routine-review-gate.ts:23-27`; `server/index.ts:5298`,
    `:5309`; test `server/routine-review-gate.test.ts:52`). In the
    reference, other unattended conversations do not count at all
    (`server/index.ts:5328`). One rule for all of them is simpler.
  - Tests: a fake routine conversation with a tool that recovered gives a
    card and no write.

### New facts for the proposals that exist

- **P434.** The scanner is now at `shared/skill-md.ts:141-151`, with the
  run pattern at `:144`. It still has no pattern for a secret, so the
  problem of P434 stays.
- **P435.** At `741b0e8684` the review can read skills, so "no tools for
  the review model" is now "four lookups that only read" (P1692). A routine
  conversation can now start a review (P1694). The constants are at
  `server/skill-review.ts:19`, `:25`, `:26`, `:28`, `:46`.
- **P428 (the department share, a later part).** The reference now has
  department grants (`server/department-skills.ts`;
  `server/skill-library.ts:380`). They are keyed by a stable department
  key, so a rename keeps them (`server/section-context.ts:175`). A file
  that cannot be read gives no grants and is not written over
  (`server/department-skills.ts:52-61`, `:78-79`). Our team is one
  person (D10), so this changes no step now. When the department share
  comes, use one function for "has this skill", as `libraryGrantFor`
  does, and freeze department grants at the start of a conversation as
  assignments are frozen (the reference does not. Inference from
  `server/host/skills-library.ts:166`).
- **P1661.** The new department file follows the rule of P1661: it is not
  written over after a failed read (`server/department-skills.ts:78-79`).
  The opt-out list of P1661 still is (`server/skill-library.ts:352-362`,
  was `:351-361`: the new import at `:16` moves it by +1).
- **P1460, P1042, P1044.** `server/routes/bot-skills.ts` moved again: the
  PATCH of the library is at `:233-271`; the library list is at
  `:178-206`.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the section "Changes up to `551b3a887f` (v0.1.199
and after)". Each line of the reference here is at `551b3a887f`. The one
commit of the range for this feature is `c03c158aeb` (#8529), in
v0.1.199.

### New proposals

- **P1785 (plan, P853 and P631, later part of P428, `bot-protocol`,
  `bot-core`). The import gives a typed skip reason, and one check
  decides "the source is gone".** The result of an import of skills from
  this computer has a skip enum: another folder holds the name, another
  folder holds the name and its source is gone, or the save failed. The
  runtime uses one function for "the source is gone". The same function
  picks the skip reason and allows the removal of the copy for every bot
  (P853).
  - Why: follows the reference. It now tells the two conflicts apart
    (`shared/setup-import.ts:18`; `server/setup-import.ts:443-446`), with
    the function that also gates the removal
    (`server/imported-skills.ts:108`, `:484`). So the import never sends
    the person to a removal that the runtime then refuses. A failed
    `stat` is not "gone" (`:117-121`), so a read error never allows a
    delete.
  - Tests: a fake folder with the old source present gives "conflict". The
    same with the old source deleted gives the stale reason. A source
    folder that cannot be read gives "conflict".
- **P1786 (plan, P853, later part of P428, `bot-core`). A stale copy is
  replaced in one command, and no bot loses the new skill.** When the
  import meets a stale copy from another folder, the desktop offers
  "Replace the old copy". The runtime checks again that the old source is
  gone, deletes the old copy, stores the new one, and writes the rows and
  their event in one transaction. A removal row of a bot binds to the
  copy it removed (its origin and hash), not only to the name. A new copy
  with the same name does not match an old removal row.
  - **Problem in the reference:** the person must remove the old copy in
    the Skills settings of one bot, and then bring the skill in again
    (commit message of `c03c158aeb`). The removal route also writes the
    name into the removal list of that bot
    (`server/routes/bot-skills.ts:165-167`). That list filters by name
    (`server/imported-skills.ts:377-378`, `:399-400`), and only a switch-on
    for that bot clears it (`:451-452`). Inference from the code: the new
    skill reaches every bot except the bot where the person pressed
    Remove. No test covers it. Between the two steps, no bot has the
    skill. The release problem: none of section 5 of `changelog.md` fits
    exactly. The nearest is "The same work done two times or lost". A
    judgment call.
  - Options: (a) follow the reference: two steps, the removal row by name.
    (b) This proposal.
  - Tests: with a fake store, remove the stale copy through bot A, bring
    in the new skill, and check that bot A and bot B both list it. A
    "Replace" while the old source came back gives the plain conflict and
    changes nothing.

### New facts for the proposals that exist

- **P853.** At `551b3a887f` `sourceFolderGone` is exported and also picks
  the skip reason of the import (`server/imported-skills.ts:106-123`;
  `server/setup-import.ts:15`, `:443-446`). The removal for every bot is
  at `server/routes/bot-skills.ts:160-168` (an older cite gave
  `:129-141`). The removal row of the acting bot stays after that removal
  (`:167`). P1786 changes that.
- **P631.** The import still never writes over a copy from another
  folder, stale or not (`server/setup-import.ts:443-446`). Detection does
  not offer such a name (`:393-396`). The reason shows only after the
  person presses import (test `server/setup-import.test.ts:210-216`). The
  onboarding text is in `src/` (not read).
- **P1694 and P428 (the department share).** The cites of
  `server/index.ts` move: the routine gate `:5276` is `:5275`, the propose
  path `:5298`, `:5309` is `:5297`, `:5308`, the count `:5328` is `:5327`.
  `server/app-settings/registry-config.ts:40-44` is `:42-46`. The other
  cited files of these proposals have no commit in the range.

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The facts are in [the research file](../research/features/skills.md),
section "Changes up to `3597bf62b6` (v0.1.200 and v0.1.201)". Line
numbers are at `3597bf62b6`.

### New proposals

- **P1897 (plan, P429, later, `bot-core`, `bot-engine`). A skill from an MCP
  server always waits for a person.** A bot can import a skill that a
  connected MCP server offers. The runtime reads only `SKILL.md` and
  `references/*.md`, and each file must match the size and the hash that
  the server lists. A card waits at every approval level, Full access
  too. Such an import is for one bot, never in a batch and never for all
  bots. The sign-in token goes only to that MCP server.
  - Why: follows the reference. It makes an MCP import wait at every level
    (`server/direct-apply.ts:32-34`, called at `server/index.ts:13391`).
    It refuses an MCP source in a batch or for all bots
    (`server/skill-request-card.ts:118-120`). It checks each file against
    the listed size and hash (`server/mcp-skills.ts:177`). It offers the
    skills of a server only when the bot searches
    (`server/index.ts:13378`).
  - Tests: a fake MCP server that changes one byte of `SKILL.md` gives a
    refusal. An import at Full access gives a card. An MCP source in a
    batch is refused. The fake server sees the token, and the stored skill
    does not contain it.
- **P1898 (plan, P1463, later, `bot-core`, `bot-protocol`). Every update of
  a skill carries the hash of the text that it read.** One update, one
  patch and each update in a batch carry `base_sha256`. The runtime
  refuses the write when the stored hash is different, with a typed
  refusal that tells the bot to read the skill again. A batch of 2 to 20
  writes shows one card. The person decides item by item, and each
  allowed item binds to the hash that the card showed. The decisions are
  written in the same transaction as the card answer, before the first
  write.
  - **Problem in the reference:** only the batch path checks
    `base_sha256` (`server/skill-batch.ts:87-89`, the hash from
    `server/skill-patch.ts:73-74`). One update or one patch on its own
    does not. So two patches of one skill from two threads can both
    apply, and the second removes the change of the first. The release
    problem: "The same work done or delivered two times, or lost"
    (changelog section 5, v0.1.194).
  - Why: better than the reference. The reference already has the hash.
    One rule for every update closes the race also for one skill. The
    batch parts follow the reference: per-item hashes
    (`server/skill-batch.ts:229-234`), decisions before the first write
    (`:268`), and a restart that continues the decided items one time
    (`:241`; test `server/skill-batch-restart.e2e.test.ts:17`).
  - Options: (a) follow the reference: the hash only in a batch. (b) This
    proposal.
  - Tests: with a fake store, two patches from two threads that read the
    same text: the second gets the refusal. A batch with one allowed and
    one undecided item applies one item, and a restart does not apply it
    again.
- **P1899 (plan, P1898, later, `bot-core`). A batch card stays open like a
  card for one skill.** When the runtime closes the open cards of a
  thread, it keeps a batch card as it keeps a card for one skill. Only
  Stop and a decision end a batch.
  - **Problem in the reference:** `closeOpenApprovals` keeps a card for
    one skill always, but keeps a batch card only when its second
    argument is true (`server/index.ts:4857`, `:4863`). Only two callers
    set it (`:11686`, `:11709`). Each other caller closes the batch card
    and releases its stages (`:4868`). So the person loses a set of
    writes that they did not answer, and the bot must ask again. The
    release problem: "The same work done or delivered two times, or
    lost" (changelog section 5). Inference from the code. No test covers
    the other callers.
  - Options: (a) follow the reference. (b) This proposal.
  - Tests: open a batch card and a card for one skill, close the open
    cards of the thread for each reason, and check that both stay open
    until Stop.
- **P1900 (plan, P428, later, `bot-core`, `bot-desktop`). Skills for the
  workspace are stored copies with a hash.** A person can give one skill
  to all bots, to a department, to some bots or to the bots of one
  computer. Each such skill is a stored copy with a hash of its files.
  The runtime checks the hash before the skill reaches a turn. A linked
  folder is not read live: the desktop copies its skills in, and when the
  folder changes it shows the change as a new version that a person
  accepts. A switched-off skill cannot be read by name. A rename writes
  the files and the row in one step, and the row and its event in one
  transaction.
  - **Problem in the reference:** a linked folder is scanned again at
    each turn, its skills are on by default and go to all bots by default,
    with no hash (`server/workspace-skills.ts:175`, `:195`, `:729`,
    `:842`). A turn checks only that `SKILL.md` exists (`:783`). If a bot
    can write to that folder, it changes a skill for every bot in scope
    with no card. A switched-off skill in scope can still be read by name
    (`:861-862`). A rename moves the folder before it writes the index
    (`:414-435`). The release problems: "A secret or an access right in
    the wrong place" and "State lost at a restart" (changelog section 5).
    Inference from the code, not run.
  - Why: better than the reference. Imported skills already check the
    digest of their folder (`server/imported-skills.ts:241`). The same
    check for every path to a turn gives one rule.
  - Options: (a) follow the reference: live folders. (b) This proposal.
    (c) Live folders, but only on a computer where no bot can write to
    the folder. That is hard to prove.
  - Tests: change a byte in a stored workspace skill, and the turn does
    not get it. Change a file in a linked folder, and the turn still gets
    the old copy until a person accepts. A switched-off skill read by name
    gives a typed refusal.
- **P1901 (plan, P428, later, `bot-core`). The text of a lesson that
  leaves a bot passes the secret redactor first.** Before a lesson goes
  from one bot to a shared skill, the runtime runs the same redactor
  that guards text on disk, then removes names and links. A name in
  capitals and a name that is also a common word are caught by a list of
  the people of the conversation, not by the shape of the word.
  - **Problem in the reference:** the privacy filter
    (`server/skill-ownership/privacy.ts:108-126`) has no pattern for keys
    or tokens. It finds a name only by its shape: one capital letter and
    then small letters (`:73`). So it misses a name in capitals, a name
    such as "Mark" or "May" that is on its word lists (`:17-61`), a
    number of fewer than 7 characters (`:10`), and single quotes
    (`:11`). Its own comment states the risk of a name in lower case
    (`:1-2`). The module has no caller yet. The release problem: "A
    secret or an access right in the wrong place" (changelog section 5).
  - Options: (a) follow the reference when it wires the module. (b) This
    proposal.
  - Tests: a lesson with a key, a name in capitals and the name "Mark"
    comes out with none of them.
- **P1902 (plan, later, `bot-engine`). The host adds the key of an API
  that a bot wraps.** When a bot turns an HTTP API into an MCP server,
  the code that it writes never gets the key. The host adds the key to
  the request in its own proxy, only for the base address that the person
  accepted.
  - **Problem in the reference:** the built-in skill `wrap-api` puts the
    key in an environment variable of the server process
    (`skills/wrap-api/SKILL.md:74-78`). Its helper guards each call
    (`skills/wrap-api/mcp-stdio.mjs:78`, `:81-82`, `:145-149`). But
    `server.mjs` is code that the bot writes, and it can read
    `process.env`. The release problem: "A secret or an access right in
    the wrong place" (changelog section 5). Inference from the code.
  - Options: (a) follow the reference: an env variable and a helper.
    (b) This proposal.
  - Tests: a fake server script that prints its environment does not
    show the key. A request to another host gets no key.

### New facts for the proposals that exist

- **P429.** At `3597bf62b6` the rule has a third input: an import from an
  MCP server waits at every level (`server/direct-apply.ts:32-34`,
  `server/index.ts:13391`). A batch of GitHub imports applies at once at
  the level of the conversation, like one import. A workspace import by
  an admin has no card and is on for all bots when the scan finds nothing
  (`server/routes/workspace-skills.ts:82-187`;
  `server/workspace-skills.ts:386-387`). The phone of the owner may now
  import, switch and remove the skills of a bot
  (`companion/src/routes.ts:170-176`), but not upload a folder
  (`server/routes/bot-skills.ts:91`).
- **P1463.** An update in a batch carries `base_sha256`
  (`server/skill-batch.ts:87-89`). One patch on its own still does not.
  P1898 extends the check.
- **P441.** `skills/` has 12 built-in skills. The new one, `wrap-api`, has
  51 trigger terms, each matched as a substring
  (`skills/wrap-api/manifest.json:7-59`). So the guide of 90 lines enters
  the prompt more often than a word match would allow.
