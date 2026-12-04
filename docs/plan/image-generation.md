# Plan: Image generation

The proposals from the research file
[`../research/features/image-generation.md`](../research/features/image-generation.md)
(batch 19, wave 2, reference commit `eb9059671`, the tag v0.1.193).
The steps, the pull requests and the order are in [`README.md`](README.md).
The author decides each proposal. Then it becomes a decision, a pull request
or a choice, and its text leaves this file. A path that starts with
`crates/`, `docs/plan/`, `docs/research/`, `docs/decisions.md` or
`docs/comparison.md` is ours. All other paths are in the reference project.

- **Steps:** none yet. The row is in the group "no". P1337 decides if the
  feature gets a step. P1341 adds to the decision of P720 (avatars), and
  P1342 adds to P48.
- **State:** all open. Decide P1337 (the scope) first. P1338 (a bot never
  changes where a saved key goes) applies to every provider, also when
  P1337 keeps "not planned".
- **The main finding:** a bot can move the custom image key to a host that
  it chooses (`server/app-settings/registry-config.ts:64`,
  `server/app-settings/registry.ts:153`). A generated image is lost from
  its conversation after a restart (`server/index.ts:2269`), and a damaged
  count file opens the daily cap (`server/image-daily-cap.ts:34-38`).

## Proposals

### P1337. Decide the scope: keep "not planned", or plan it after avatars

- Kind: a decision of scope. Follows the reference if we build it.
- File to change: `docs/plan/README.md`, "Gaps that have no step", and the
  row of `docs/research/reference-features.md` (column "Ours").
- What the reference does: one provider module serves the bot tools and
  the avatars (`server/image-generation.ts:79-131`, `:239-385`). "Bots use
  this when you ask for an image in a chat" and avatars use the same
  providers (`docs/image-generation.md:3-5`). The tools come only when a
  provider is ready (`server/image-generation.ts:192-195`,
  `server/drivers/agents-catalog.ts:886`).
- Options:
  - (a) Keep "not planned". The provider module of P720 (avatars) stays
    for avatars only. The tools `generate_image` and `edit_image` do not
    come.
  - (b) Plan a step after the avatars step of P710 and after step 12 (our
    own tools as an MCP server). The step adds the two tools, the route
    checks, the limit for each reply and the daily cap on the
    `ImageProvider` trait of P720 (recommended if the author wants bot
    images).
  - (c) Plan only `generate_image` first, and `edit_image`, GIF and
    Higgsfield later. These three need GPT-Image-2.6 or an MCP sign-in
    (`server/image-generation.ts:259`, `:265`, `server/higgsfield-mcp.ts:61-81`).
- Why: P720 already builds most of the provider layer. The extra parts are
  the route checks (`server/routes/image-tools.ts:81-128`), the daily cap
  (`server/image-daily-cap.ts`) and the tool definitions
  (`server/drivers/agents-image-tools.ts:15-49`).
- Crates: `bot-core` (the command, the checks, the cap), `bot-desktop` or
  `bot-cli` (the `reqwest` providers), the MCP server of step 12 (the two
  tools).
- Decide first: the other proposals go to the step that this one gives.

### P1338. A bot never changes the address that a saved key goes to

- Kind: a new decision. Better than the reference.
- Problem in the reference: a bot can move the custom image key to a host
  that it chooses. The setting `ai.images` lets a bot write `customUrl`
  (`server/app-settings/registry-config.ts:64`). The write has the tier
  "safe", so it is applied at once with an Undo card and no approval
  (`server/app-settings/registry.ts:153`). The saved custom key then goes
  as a bearer token to `<customUrl>/images/generations` at the next image
  (`server/image-generation.ts:127-128`, `:257`). The same files stop this
  in two other places: "a custom endpoint's address is where its key goes,
  so only the person sets it" (`registry-config.ts:55-56`), and "once one
  is saved only the person moves it" (`registry.ts:256-257`). Theme "A
  secret or an access right in the wrong place" (6 of 6 periods; for image
  endpoints also v0.1.190, "Image endpoints refuse cloud metadata
  addresses").
- Limits of the problem: a later image still needs a person's turn
  (`server/routes/image-tools.ts:87`). The URL check still refuses the
  metadata addresses and plain HTTP to a public host
  (`shared/image-generation.ts:133-167`). An HTTPS public host passes.
- Files to change: `docs/decisions.md` (a new decision), and the row "A
  secret in the wrong place" of the table "The problems of the reference,
  and the proposals" in `docs/plan/README.md`.
- Options:
  - (a) One rule for all providers: the type of a setting that a bot can
    write has no address field for a slot that has a saved key. Only the
    person changes it, in Settings (recommended).
  - (b) Follow `registry.ts:256-257`: a bot can set the address only while
    no key is saved.
  - (c) Keep the reference.
- Proposed text for `docs/decisions.md`:

  > **A bot never changes where a saved key goes.** The address of a
  > provider decides where its key is sent. A setting that a bot can write
  > has no address field for a provider with a saved key. Only the person
  > changes that address, in Settings.

- Step: step 6 (settings) for the rule, and the step of P1337 for the
  image setting. Also the app settings step (`app-settings.md`).

### P1339. Store a generated image as a row of its turn

- Kind: a note for step 8, and a part of the step of P1337. Better than the
  reference.
- Problem in the reference: an image that the provider made and that the
  daily cap counted is lost from the conversation after a restart. The
  server saves the file, but the link "this file belongs to turn X" is
  only in the map `turnAttachmentsByTurn` in memory (`server/index.ts:2269`,
  `:2763`). The map lands the files only on `turn.completed` or
  `runtime.error` (`:6337-6343`, `:6604`, `:6623`). The count of the limit
  for each reply also starts at 0 again. The image counts in the daily cap
  when it is made (`server/routes/image-tools.ts:114`, `:124`). Theme
  "State lost at a restart or a crash" (6 of 6 periods; for example
  "keep turns waiting for capture across a restart", v0.1.107).
- Options:
  - (a) One transaction writes the attachment row with its thread and
    turn, and the count of the day. At start, the recovery of the turn
    (`changelog.md` section 7, "State lost at a restart or a crash") lands
    the rows of a turn that ended, and removes the rows and files of a turn
    that fails (recommended).
  - (b) Keep the reference: a list in memory, and the files on disk.
- Why: `AGENTS.md` says that each state change writes the row and its
  event in one transaction before anything acts on it.
- Step: step 8 (the store), and the step of P1337.
- Not verified: whether the leftover sweep of the reference deletes the
  file after a restart (`server/index.ts:11919`).

### P1340. The daily count in the store, and no write after a failed read

- Kind: a note for step 8, and a part of the step of P1337. Better than the
  reference.
- Problem in the reference: a damaged count file reads as 0 images, and
  the next image writes over it, so the cap of 50 a day opens
  (`server/image-daily-cap.ts:34-38`, `:51-53`; test
  `server/image-daily-cap.test.ts:48-52`). A failed write keeps the count
  only in memory, and a restart loses it (`server/image-daily-cap.ts:54-56`;
  test `server/image-daily-cap-persistence.test.ts:23-30`). Themes "A file
  written over after a failed read" (2 of 6 periods; v0.1.103, v0.1.151,
  v0.1.190) and "Usage and cost numbers corrected" (5 of 6 periods).
- Options:
  - (a) A row of the store for the count of each local day. A failed read
    is a typed error, and the command refuses with a reason (recommended).
  - (b) Keep a file, but a failed read refuses the next image and does not
    write.
  - (c) Keep the reference: the cap opens on a damaged file.
- What stays as in the reference: 50 images in one local day for the
  installation (`server/image-daily-cap.ts:9`), images in progress count
  (`:43-47`), avatars do not count (`:2-3`).
- Step: step 8, and the step of P1337.

### P1341. The error type says if the request was sent

- Kind: an addition to the decision of P720 (`docs/plan/avatars.md`).
  Better than the reference.
- Problem in the reference: Higgsfield can start the backup after its job
  ran, so the person can pay two providers for one image. A poll that
  fails with a sign-in, credits or plan answer keeps the flag "never
  started" after three tries (`server/higgsfield-mcp.ts:106`, `:116-121`,
  `:253-261`, `:279-283`). A job that ends as `failed` with a credits text
  does the same (`:211`). The backup rule reads only that flag
  (`server/image-generation.ts:145-151`, `:374`). Theme "The same work
  done or delivered two times, or lost" (6 of 6 periods). Inferred from the
  code. No test shows it. The only poll failure test uses a plain RPC error
  (`server/higgsfield-mcp.test.ts:88-93`).
- Options:
  - (a) The error of `ImageProvider` has a phase: "before the send" or
    "after the send". Only a "before" error lets the backup run. The
    compiler refuses a backup after the send (recommended).
  - (b) Keep a boolean flag, and set it to false for each error after the
    job starts.
  - (c) Keep the reference.
- What stays as in the reference: the backup runs only for "not set up",
  no connection, and HTTP 401, 402, 403 or 429. A time-out, a 5xx and a 400
  stay on the base (`server/image-generation.ts:141-143`,
  `docs/image-generation.md:66-82`).
- Step: the step of P710 (avatars), because P720 makes the trait there.
- Proposed text to add to the decision of P720:

  > The error of a provider says if the request was sent. The backup runs
  > only for an error before the send.

### P1342. Fix the image flag when a conversation starts

- Kind: a note for step 12, with P48. A judgment call inside a release
  theme.
- Problem in the reference: a key that the person saves during a
  conversation changes the tool list at the next turn. The reference says
  that a tool that comes or goes "re-bills the whole conversation
  uncached", so the list must depend only on the conversation
  (`server/agents-turn.ts:1-4`). But it reads `imageGenerationReady(cfg)`
  again for each turn (`server/index.ts:1804`). For research and the local
  VM it keeps the value: "a turn's tools never change once known"
  (`server/index.ts:1791`). Theme "The size of the tool list of one turn"
  (5 of 6 periods).
- Options:
  - (a) Read the flag one time when the conversation starts. The route
    refuses with a typed reason when no provider is ready
    (`server/routes/image-tools.ts:105-107`). A new key takes effect in a
    new conversation (recommended if the cache matters more).
  - (b) Keep the reference: the tools come at the next turn after a key is
    saved.
- Also note for step 12: the two tools add 1,947 bytes and 2 tools to the
  list (`server/drivers/agents-catalog-goldens/profiles.json:1729`,
  `default` 63,964 bytes against `default+images` 65,911). The person can
  switch them off as the group `images`
  (`server/drivers/agents-tool-groups.ts:16`). On a bridged engine they
  are behind `find_tool`
  (`server/drivers/agents-catalog-goldens/bridged.tools-list.json:571-572`).
- Step: step 12.

### P1343. Retry a custom gateway with `size: "auto"` only for a size error

- Kind: a judgment call inside a release theme. The reference made this
  choice on purpose.
- Problem in the reference: one image can be billed two times on a custom
  gateway. After any answer that is not OK, except 401, 402, 403 and 429,
  the server sends the request again with `size: "auto"`
  (`server/image-generation.ts:300-310`; tests
  `server/image-generation.test.ts:303-345`). That includes a 5xx. The page
  of the reference says that after a 5xx the image "may already be made
  and billed", and for that reason the backup does not run
  (`docs/image-generation.md:75-78`). Theme "The same work done or
  delivered two times, or lost" (6 of 6 periods).
- Options:
  - (a) Retry only for a 400, the answer of a gateway that refuses the
    size. A 5xx stays an error.
  - (b) A setting of the custom gateway: "size auto only". The server then
    always sends `auto` and never retries.
  - (c) Keep the reference: one retry for a 400 and a 5xx (recommended if
    we follow the reference by default, `MEMORY.md`, 2026-11-23).
- Step: the step of P1337.

### P1344. The same checks for each image of a turn

- Kind: a judgment call. The cost is on another account.
- Problem in the reference: images that the Codex engine makes itself go
  around the rule that only a person's turn makes an image, around the
  daily cap and around the limit for each reply. The server parks them
  with no check (`server/index.ts:6368-6375`). A routine turn on Codex can
  make pictures with nobody there. The page of the reference says that
  the person's-turn rule exists "so nothing spends the image key
  unattended" (`docs/image-generation.md:27-30`). Codex images bill the
  ChatGPT plan, not an image key (`docs/image-generation.md:62-64`), and
  "count toward Images per reply" means only that they fill the same map
  (`server/index.ts:2763`). Theme "A secret or an access right in the
  wrong place" (6 of 6 periods), as an access right.
- Options:
  - (a) One function in `bot-core` checks each image of a turn: the
    person's turn, the limit for each reply, the daily cap. A driver gives
    its native images to that function. An image that fails the check is
    not attached, and the turn gets an activity row with the reason.
  - (b) Count native images in the limit for each reply only, as the page
    of the reference says.
  - (c) Keep the reference (recommended if we follow the reference by
    default).
- Also: a capability flag of the driver says that the engine makes images
  itself (`AGENTS.md`: engine behaviour is gated by capability flags). The
  reference reads the Codex item type `imageGeneration`
  (`server/drivers/codex.ts:1015-1027`) and removes the base64 and the
  provider path from the log (`:181-192`).
- Step: the step of P1337, and the Codex adapter when it comes.

### P1345. One provider enum makes the tool schema

- Kind: a judgment call. No release theme.
- Problem in the reference: the provider list of the tool is typed out in
  the tool definition (`server/drivers/agents-image-tools.ts:44`), and
  the constant `IMAGE_PROVIDERS` has the same list
  (`shared/image-generation.ts:2`). A new provider added to one list and
  not the other gives a tool that offers a provider that the route
  refuses, or that never offers a provider that the route takes
  (`server/routes/image-tools.ts:26-33`).
- Options:
  - (a) One enum in `bot-protocol`. The schema of the tool comes from it
    (recommended).
  - (b) Keep two lists, and a test that compares them.
- Step: the step of P1337, with step 12.

## Facts for other research files


The worktree did not change these files. Each fact is at `eb9059671`.

1. `docs/research/features/avatars.md`, sections 4.4 and 3.8:
   - The environment variables that win over the image keys in the file
     are at `server/config.ts:715-718`. The file cites `:750-753`.
   - `syncCredentialEnv` and its image rows are at `server/config.ts:759-768`.
     The file cites `:793-795`.
   - The atomic write of `config.json`, mode `0600`, after a backup, is at
     `server/config.ts:953-954`. The file cites `:990`.
   - The three image variables are in `WORKSPACE_CREDENTIAL_ENV` at
     `server/credential-env.ts:32-34`. The file cites `:4`, `:31-33`,
     `:57-60`.
   - `configStatus` sends `imageGen: avatarImageStatus(cfg)` at
     `server/index.ts:11554`. The file cites `:11556`, `:11588`.
2. `docs/research/features/agent-tools.md:1016`: the catalog filter of
   `generate_image` and `edit_image` is at
   `server/drivers/agents-catalog.ts:886`. The file cites `:863`.
3. `docs/research/features/write-only-secrets.md`:
   - A bot can ask for the OpenAI image key with
     `POST /api/internal/request-credential` and `credentialId:
     "openaiImageApiKey"`. The window shows a secret card. The bot "can
     use it but never read it back" (`server/index.test.ts:6604-6629`). A
     second request replaces the first card, and a dismiss of the old
     card gives 409 (`:6986-7032`). The phone saves it with
     `PUT /api/config?secretStorage=external` (`:7127-7136`).
   - The finding of P1338: a bot can move where the custom image key goes
     (`server/app-settings/registry-config.ts:64`,
     `server/image-generation.ts:127-128`).
4. `docs/research/features/app-settings.md`: the entry `ai.images`
   (`server/app-settings/registry-config.ts:61-68`) lets a bot write
   `primary`, `fallback`, `maxPerTurn`, `complexity` and `customUrl`, with
   the tier "safe" (`server/app-settings/registry.ts:153`). It has no
   person-only rule for `customUrl`, unlike `ai.routing` (`:55-56`) and the
   provider addresses (`registry.ts:256-257`).
5. `docs/research/features/tool-selection.md`: `images` is a tool group
   with the two image tools (`server/drivers/agents-tool-groups.ts:16`).
   The window gets it as a switch only when generation is ready
   (`server/index.ts:11535`). A test keeps the token estimate of the
   group within 0.8 to 1.25 times its bytes divided by 4
   (`server/drivers/agents-tool-groups.test.ts:71-86`).
6. `mobile-generated-images.md` (not researched yet):
   - Codex native images: `server/drivers/codex.ts:1015-1027` (capture),
     `:181-192` (the log without base64 and without `savedPath`),
     `:980-989` (no tool row).
   - The server never sends an `assistant_image` event live to the window
     (`server/index.ts:6293`), and drops the images of a goal coordinator
     (`:6266-6271`).
7. `docs/research/changelog.md`, section 5: no change. This feature adds
   examples to the themes "A secret or an access right in the wrong place",
   "State lost at a restart or a crash", "A file written over after a
   failed read" and "The same work done or delivered two times, or lost".
   Section 5 lists release quotes only, so these code examples belong in
   the plan, not in the changelog.
