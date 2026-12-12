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
- **Updated on 2026-12-05 to commit `26a102f16`, the tag v0.1.195.** The
  range changed this feature much (v0.1.194, "Train IMG"). P1342 and
  P1344 are overtaken by v0.1.195. New facts for open proposals are in the
  section "New facts for open proposals". The new proposals P1507 to P1527
  are at the end of "Proposals". Line numbers in the new parts are at
  `26a102f16`.
- **Updated on 2026-12-12 to commit `3597bf62b6`, the tag v0.1.201**
  (batch 26). No commit of the range changes the feature. No new
  proposal. The facts are in the section "Update to `3597bf62b6` (v0.1.200
  and v0.1.201)" at the end.
- **The main finding:** a bot can move the custom image key to a host that
  it chooses (`server/app-settings/registry-config.ts:64`, `:77` at
  `551b3a887f`, `server/app-settings/registry.ts:153`). A generated image is lost from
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
  (`server/app-settings/registry-config.ts:64`, `:77` at `551b3a887f`).
  The write has the tier
  "safe", so it is applied at once with an Undo card and no approval
  (`server/app-settings/registry.ts:153`). The saved custom key then goes
  as a bearer token to `<customUrl>/images/generations` at the next image
  (`server/image-generation.ts:127-128`, `:257`). The same files stop this
  in two other places: "a custom endpoint's address is where its key goes,
  so only the person sets it" (`registry-config.ts:55-56`, `:62` at
  `551b3a887f`), and "once one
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
  the next image writes over it, so the cap of 100 a day (50 up to
  v0.1.198, see "Notes from batch 24") opens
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
- What stays as in the reference: 100 images in one local day for the
  installation (`server/image-daily-cap.ts:9` at `741b0e8684`; 50 before
  `46c0940a3c`, see "Notes from batch 24"), images in progress count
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

**Overtaken by v0.1.195.** Since v0.1.194 the image flag is `true` for each
turn, and the route checks the provider at each call
(`server/index.ts:1805`, `server/routes/image-tools.ts:175-176`). A saved key
no longer changes the tool list. The same problem now applies only to
`generate_speech` (its flag `speech` is read for each turn), and voice is
"not planned". P1519 notes it. The size note of this proposal is now: the
two image tools add 2,318 bytes
(`server/drivers/agents-catalog-goldens/profiles.json:1743`), and
`find_tool` is at `bridged.tools-list.json:687`.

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

**Overtaken by v0.1.195.** The reference now does option (a) in its own way
(v0.1.194, `1e6e057382`). An engine picture passes the person's turn, the
limit for each reply and the daily cap before it lands
(`server/engine-images.ts:70-84`, `server/index.ts:6369`). A turn that no
person started runs the engine with its picture tool off. So this is no
longer better than the reference. P1516 follows the reference.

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

## New proposals from the update to `26a102f16` (v0.1.195)

The research of this update is in
[`image-generation.md`](../research/features/image-generation.md),
sections 3.1 to 3.24. Line numbers are at `26a102f16`. Each
proposal goes to the step of P1337, except where it names another step.

### P1507. The image and clip tools stay listed, and a missing key is a typed refusal

- Kind: follows the reference.
- What the reference does: since v0.1.194 the image and clip tools are in
  the tool list with or without a key (`server/index.ts:1805`). A call with
  no key makes nothing and tells the bot to ask for a key with
  `request_credential` on a secure card (`server/routes/image-tools.ts:23`,
  `server/routes/video-tools.ts:25`). The route reads the settings at each
  call, so the next call after the person saves the key works
  (`server/routes/image-tools.ts:298`).
- For us: the tool server of step 12 lists the media tools from host
  flags that do not change in a conversation. The command of the tool
  returns a typed refusal `NoKey { credential }`. The text that asks for
  the key is built from that stored value, not from model output
  (`AGENTS.md`).
- Step: step 12 and the step of P1337.

### P1508. "No key" names the key that the chosen base needs

- Kind: better than the reference. A judgment call: no release theme.
- Problem in the reference: when the person chose a base in Settings that
  has no key, the refusal still asks for a Gemini or OpenRouter key
  (`server/routes/image-tools.ts:23`, `:175-176`). A key of another
  provider does not help, because the Settings choice makes every image
  (`:156-157`). Example: the base is xAI with no `xai.key`. The bot asks for
  a Gemini key, the person saves it, and the next call fails the same way.
  It came in v0.1.194.
- For us: the refusal of P1507 names the provider of the chosen base and its
  credential id. In Automatic it names the connections that can make the
  image.

### P1509. A typed error says if a provider did work, with no search of the body

- Kind: better than the reference. It extends P1341.
- Problem in the reference: since v0.1.194 the server decides "never
  started" with regular expressions on the error body
  (`server/image-generation.ts:282-292`). A 403 or 429 with the word
  "blocked" or "policy" stays on the base, and a "model missing" 400 in
  other words does not move on. The router now tries up to 3 models for
  one image (`server/media-router.ts:145`), so a wrong class can send the
  same image to more providers. Theme "The same work done or delivered
  two times, or lost" (6 of 6 periods). It came in v0.1.194.
- For us: the error of `ImageProvider` is an enum: `NotSent` (no key, no
  route, refused before the request), `RefusedBeforeWork { reason:
  NoCredit | RateLimited | ModelMissing | OptionRefused }`,
  `PromptRefused`, `MayBeBilled`. Each provider client maps its own
  documented codes. Only `NotSent` and `RefusedBeforeWork` let the backup
  or the next routed model run. `PromptRefused` never moves on, as in the
  reference ("a provider's safety decision is never routed around",
  `server/image-generation.ts:283`).

### P1510. Keep a paid image when the turn ends or the save fails

- Kind: better than the reference. It updates P1339.
- Problem in the reference: an image that the provider made and the day
  counted can be lost. When the turn ended, the bytes are dropped and the
  bot gets 409 (`server/routes/image-tools.ts:196-201`). With `save_as`,
  `keep` already stored a copy (`:197`). When `placeFile` then fails, the
  card says "The image could not be saved on this computer.", the answer
  is 500, and the stored copy is on no card (`:207-219`). Theme "The same
  work done or delivered two times, or lost" (6 of 6 periods). The paths
  came in v0.1.194 (`save_as`, media cards).
- For us: one transaction writes the attachment row with its turn and the
  count of the day as soon as the bytes are checked. The card row points
  at it. A failed copy to the bot's folder keeps the row, and the answer
  tells the bot where the image is.

### P1511. The recovery at start ends each media card that stays "making"

- Kind: better than the reference.
- Problem in the reference: the route stores a card in the state `making`
  before the provider call (`server/routes/image-tools.ts:190`,
  `server/host/media-cards.ts:26-28`). Only `done` or `failed` change it
  (`packages/phone-protocol/src/media-card.ts:57-59`). No server code ends
  a card after a crash. A clip job can take 14 minutes
  (`server/video-generation.ts:12`), so the risk is not small. Themes "A
  turn or a wait that does not end" and "State lost at a restart or a
  crash" (6 of 6 periods each). The cards came in v0.1.194. Not verified:
  the window may show such a card as stopped.
- For us: the recovery of a turn at start marks each card of that turn as
  failed. The reason is "The app stopped before the media was ready". The
  card rows and the turn row change in one transaction. A clip card says that the clip may
  still be billed.
- Step: step 8 (the store) and the step of P1337.

### P1512. A chat or voice key pays for images and clips only after the person allows it

- Kind: a choice. Option (a) follows the reference. Option (b) is better
  than the reference.
- Problem in the reference: since v0.1.194 the OpenAI chat key, the ModelGo
  chat key and the Gemini voice key also pay for images, avatars and clips
  (`server/media-connections.ts:17-23`). The commit says that nothing is
  migrated. A person who saved a chat key may not expect up to $20 a day
  of clips on it (`shared/video-generation.ts:8`). The comment above
  `imageGen` still says "choosing a router never reuses a cloud key"
  (`server/config.ts:337`). Theme "A secret or an access right in the
  wrong place" (6 of 6 periods), as an access right. The reference chose
  one key for each provider on purpose, and the caps limit the cost.
- Options:
  - (a) Follow the reference: one key for each provider, with the caps.
  - (b) A connection key pays for images or clips only after the person
    turns that on for the connection. A key saved on the secure card of a
    media tool turns it on. The status says which key pays (recommended).
- Step: the step of P1337, and the avatar step of P710 (avatars use the
  same keys).

### P1513. A separate limit for each turn for saved images

- Kind: a choice. The reference wants working files for the video skill.
- Problem in the reference: an image with `save_as` does not count in the
  limit for each reply or in the images in progress
  (`server/routes/image-tools.ts:148-149`, `:189`). One person's message can
  make up to 100 saved images, the daily cap
  (`server/image-daily-cap.ts:9`; 50 before `46c0940a3c`, see "Notes from
  batch 24"). The nearest theme is "Usage and cost
  numbers corrected" (5 of 6 periods). It came in v0.1.194.
- Options:
  - (a) Follow the reference (recommended if we follow the reference by
    default).
  - (b) A separate limit for saved images in each turn, with a default in
    the settings.

### P1514. The media router as a pure function with dated tables

- Kind: follows the reference.
- What the reference does: in Automatic, the router lists the models of
  each connected key. It finds the intent of the prompt: text, likeness or
  general. It ranks the models by a table of the intent, and the maker's
  own key comes first (`server/media-router.ts:31-42`, `:62-92`). The tables
  carry the date of the judgment (`:4`). The route tries at most 3 models,
  and moves on only after a refusal before any work
  (`server/media-router.ts:145`, `server/routes/image-tools.ts:126-136`).
  A Settings choice makes every image (`:156-157`).
- For us: a pure function in `bot-core` from (models, ask) to a ranked
  list, with unit tests. The catalog reads are I/O in `bot-desktop` or
  `bot-cli`. The intent words are English only in the reference
  (`server/media-router.ts:63-64`). A prompt in another language gets the
  "general" table. That is a note, not a proposal.

### P1515. Reference images from the bot's folders or from this conversation

- Kind: follows the reference.
- What the reference does: `generate_image` takes 1 to 4 references
  (`server/drivers/agents-image-tools.ts:5`). Each one is a file of the
  bot's folders, or an upload that this thread references
  (`server/turn-images.ts:122-125`, `server/index.ts:2764`). The bytes come
  from one handle opened inside the root (`server/routes/image-tools.ts:89-91`).
  A provider that cannot take references refuses before the request
  (`server/image-generation.ts:412-413`).
- For us: the attachment rows of P301 already have their thread. So "this
  conversation has it" is a query of the store, not a search of the
  messages.

### P1516. The engine's own pictures pass the same checks

- Kind: follows the reference. It replaces P1344.
- What the reference does: since v0.1.194 an engine picture lands only for
  a person's turn, within the limit for each reply and within the daily
  cap (`server/engine-images.ts:78-84`). A turn that fails the check before
  it starts runs with the engine's picture tool off (`:72-75`).
- For us: one function in `bot-core` checks each image of a turn. A driver
  capability flag says that the engine makes pictures itself (`AGENTS.md`:
  engine behaviour is gated by capability flags).
- Step: the step of P1337, and the Codex adapter when it comes.

### P1517. A person can switch the clip tool off for one bot

- Kind: better than the reference.
- Problem in the reference: `generate_video` and `generate_speech` are in
  `CORE_TOOLS` (`server/drivers/agents-tool-groups.ts:36`). The `images`
  group has only the two image tools (`:16`). The clip flag is on for each
  turn (`server/index.ts:1805`). So a person who switches off images for a
  bot still leaves it able to spend money on clips. Only a missing key and
  the dollar cap stop it. Theme "A secret or an access right in the wrong
  place" (6 of 6 periods), as an access right. It came in v0.1.194.
- For us: a group `media` with the image and clip tools, or the groups
  `images` and `clips`, in the tool selection of step 12.
- Step: step 12, with `tool-selection.md`.

### P1518. A test keeps the fullest tool list of each engine under its budget

- Kind: better than the reference.
- Problem in the reference: the fullest Team Cloud list must stay under
  the 56,000 bytes of Gemini. Three commits of this range cut the words of
  other tools by hand for it: `a4f3367465` (55,988, then 55,991 bytes), `ff7d63f23e`
  ("came to 56064 bytes, over the 56000 budget") and `9e01df713d`. The fit
  now also swaps the media descriptions for short ones
  (`server/tool-schema-profile.ts:439-458`, `:449-468` at `551b3a887f`). Theme "The size of the tool
  list of one turn" (5 of 6 periods: v0.1.101, v0.1.120, v0.1.182,
  v0.1.184). It came again in v0.1.194.
- For us: follow the order of the fit (the schemas first, then short
  descriptions). A test fails when the fullest list of an engine profile
  is over its budget. So the pull request that adds a tool pays for it.
- Step: step 12.

### P1519. Decide the scope of clips, and keep voiceovers "not planned"

- Kind: a decision of scope. It adds to P1337.
- What the reference does: since v0.1.194 the same feature makes paid video
  clips (`generate_video`, sections 3.21 to 3.23) and voiceover files
  (`generate_speech`, section 3.24). The clip code is large:
  `server/video-generation.ts` has 785 lines.
- Options:
  - (a) Images only. Clips and voiceovers stay "not planned".
  - (b) Images first, then clips in a later step with P1520 to P1527
    (recommended if the author wants bot images).
  - (c) Images and clips in one step.
- Voiceovers: voice is "not planned", so `generate_speech` stays out in
  each option. Note for a later decision: its flag is read for each turn
  (`server/index.ts:1805`), so a voice that the person sets up during a
  conversation changes the tool list. The image part of P1342 had this
  problem.
- Decide with P1337.

### P1520. One clip has four outcomes, and a clip is never sent two times

- Kind: follows the reference.
- What the reference does: a clip is `made`, `refused` (no job ran),
  `failed` (a job ran, no clip) or `may-bill` (nobody knows)
  (`server/video-generation.ts:209-219`). Only `refused` frees the money.
  A 5xx, a 408, a 409, no answer, a stop or the deadline of 14 minutes is
  `may-bill`, and the order is never sent again (`:283-308`, `:758-785`).
  ModelGo gets an idempotency key and one lookup after `may-bill`
  (`:645-666`).
- For us: `enum ClipOutcome { Made, Refused { elsewhere }, Failed, MayBill }`
  in `bot-core`, and a `ClipProvider` trait with `catalog`, `submit`,
  `poll` and `download`. The compiler makes each caller handle `MayBill`.
- Step: the clip step of P1519.

### P1521. The daily dollar cap is a row of the store

- Kind: better than the reference. It extends P1340 to clips.
- Problem in the reference: a damaged `video-generation-day.json` reads as
  $0. The next paid clip writes over it, so the $20 cap opens again for
  the rest of the day (`server/video-daily-cap.ts:27-36`, `:48-50`). A
  failed write keeps the spend in memory only, and a restart loses it
  (`:51-53`). Themes "A file written over after a failed read" (2 of 6
  periods) and "Usage and cost numbers corrected" (5 of 6). It came in
  v0.1.194. It is the same fault as the image day file of P1340.
- For us: one row for each local day with the held and the spent dollars,
  in the store of step 8. A failed read is a typed refusal, and no clip
  is sent.
- Step: step 8 and the clip step of P1519.

### P1522. A paid clip needs a quote that the person approved

- Kind: better than the reference. A judgment call: no theme matches
  exactly. The nearest is "The approval model changed" (6 of 6 periods).
- Problem in the reference: "quote first, then the person's Go" is only
  text in the tool and in the skill
  (`server/drivers/agents-video-tools.ts:22`). The server sends a paid clip
  with no quote (`server/routes/video-tools.ts:126-161`). The notice before
  the first paid clip comes as the clip is sent, not before
  (`server/routes/video-tools.ts:159-161`,
  `server/host/clip-cost-notice.ts:38-49`). The commit of v0.1.194 records
  the failure: "a bot asked for no questions rendered four clips and then
  showed the storyboard."
- Options:
  - (a) Follow the reference: the quote and the notice, with the dollar
    cap.
  - (b) `quote` stores a quote row with its price and its settings. A paid
    call must name a quote that a later turn of the person approved, else
    a typed refusal (recommended).
  - (c) As (b), but only above a price that the person sets.
- Step: the clip step of P1519.

### P1523. Count the clips of a turn from the rows of the store

- Kind: better than the reference.
- Problem in the reference: the clip count and the speech count of a turn
  are maps in memory (`server/routes/video-tools.ts:225`,
  `server/routes/speech-tools.ts:129`). After a restart in the middle of a
  turn, the count starts at 0, so a turn can pass 12 clips. Theme "State
  lost at a restart or a crash" (6 of 6 periods). It came in v0.1.194.
- For us: the count is the number of media card rows of the turn in the
  store. The reference already does this for the images that cards show
  (`server/host/media-cards.ts:23-24`, `:42`).
- Step: the clip step of P1519.

### P1524. The media card is a state type in `bot-protocol`

- Kind: follows the reference.
- What the reference does: a card starts one time as `making` and ends
  one time as `done` or `failed`. Each other event leaves it as it is
  (`packages/phone-protocol/src/media-card.ts:52-60`). The card is a
  stored message, written when the call starts and patched one time
  (`server/host/media-cards.ts:26-40`).
- For us: an enum `MediaCard { Making, Done, Failed }` in `bot-protocol`,
  and a pure function for the change. The runtime writes the card row and
  its event in one transaction (`AGENTS.md`). This also covers the tool
  part of P1339.

### P1525. The clip tool takes only what the models can make

- Kind: a choice. No release theme.
- Problem in the reference: `generate_video` allows `seconds` up to 30
  (`server/drivers/agents-video-tools.ts:28`, `server/routes/video-tools.ts:36`),
  but each listed model stops at 15 s (`server/video-generation.ts:446`,
  `:531`). The plan takes the longest length with no refusal (`:184`). The
  tool says ".mp4", but the route also takes `.webm`
  (`server/routes/video-tools.ts:32`). It came in v0.1.194.
- Options:
  - (a) Follow the reference: the answer and the quote say the real length.
  - (b) The tool schema comes from one Rust type. A length that no model
    makes is a typed refusal, or the quote says the length first.

### P1526. Check the type of a clip from its bytes

- Kind: a choice. No release theme.
- Problem in the reference: `saveClip` takes `video/webm` or `video/mp4`
  from the `content-type` header (`server/video-generation.ts:339`). The
  image path checks the bytes and never trusts the claimed type
  (`server/generated-image.ts:8-45`). It came in v0.1.194.
- Options:
  - (a) Follow the reference.
  - (b) Check the MP4 `ftyp` box or the WebM EBML header before the file
    goes into the bot's folder (recommended: it is small).

### P1527. A provider key goes only to its own host, with no redirect

- Kind: follows the reference. It adds to the decision of P720.
- What the reference does: each keyed clip request goes by HTTPS to the
  domain of the provider, with no user or password in the URL and
  `redirect: "manual"` (`server/video-generation.ts:242-271`). A signed
  link is fetched with no key and `redirect: "error"` (`:352-364`). A
  provider error has the key replaced with `[key]` and is cut to 300
  characters (`:274`). A ModelGo key goes only to ModelGo's host
  (`server/modelgo-media.ts:7-8`).
- For us: one `reqwest` client for each provider with
  `redirect::Policy::none()` and a host check. A test sends a redirect and
  checks that the key does not follow it.

## New facts for open proposals

Each fact is at `26a102f16`.

- **P1337** (the scope): "The tools come only when a provider is ready" is
  wrong now. The tools are always listed (`server/index.ts:1805`). The
  scope grew: references, `save_as`, the router, ModelGo, media cards,
  clips and voiceovers. P1519 adds the scope of clips. The lines of its
  citations moved: `PROVIDERS` is at `server/image-generation.ts:158-221`,
  the route checks at `server/routes/image-tools.ts:138-227`, the tool
  definitions at `server/drivers/agents-image-tools.ts:18-55`.
- **P1338** (a bot moves the custom key): still true. The rule
  `server/app-settings/registry-config.ts:64` did not change. The custom
  URL is now at `server/image-generation.ts:219`.
- **P1339** (an image as a row of its turn): partly overtaken. A tool image
  is now a stored card message at once (`server/host/media-cards.ts:26-38`).
  Engine pictures still park in memory (`server/index.ts:2271`,
  `:6366-6372`). New loss paths are in P1510. The card part is P1524.
- **P1340** (the daily count in the store): still true. The image cap file
  did not change, except `full()` (`server/image-daily-cap.ts:45`). The cap
  now also counts engine pictures. The same fault is now in the dollar cap
  of clips (P1521).
- **P1341** (the error says if the request was sent): still open, but its
  bullet "What stays as in the reference" is wrong. Since v0.1.194 a 404
  and a 400 or 422 that names a missing model move to the backup, and a
  body about safety or policy stops it (`server/image-generation.ts:280-292`).
  P1509 extends it.
- **P1343** (the custom retry): still true. The retry is at
  `server/image-generation.ts:461-471`.
- **P1345** (one provider enum): still open, and the drift that it
  predicted came in v0.1.194. `IMAGE_PROVIDERS` and the route have
  `modelgo` (`shared/image-generation.ts:2`,
  `server/routes/image-tools.ts:46`), but the tool enum does not
  (`server/drivers/agents-image-tools.ts:48`). So a bot cannot name ModelGo.
  The tool text also says "it must be their base or backup", but the route
  ignores the name when the person chose a base
  (`server/routes/image-tools.ts:156-157`).

## The problems of `changelog.md` section 5 in this update

- "A secret or an access right in the wrong place": P1512, P1517.
- "The same work done or delivered two times, or lost": P1509, P1510.
- "A turn or a wait that does not end" and "State lost at a restart or a
  crash": P1511, P1523.
- "The size of the tool list of one turn": P1518.
- "A file written over after a failed read" and "Usage and cost numbers
  corrected": P1521, and P1513 as the nearest theme.
- Judgment calls, with no release problem: P1508, P1522 (nearest "The
  approval model changed"), P1525, P1526.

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

### Facts for other research files from the update to `26a102f16`

The worktree did not change these files. Each fact is at `26a102f16`.

1. `docs/research/features/agent-tools.md`: the catalog filter of the
   media tools is at `server/drivers/agents-catalog.ts:895` (image and
   clip) and `:905` (`send_voice_note` and `generate_speech`). The file
   cites `:863`. The commits `fe48b163f9` and `c618d8066c` change only the
   words of `skill_manage` about a shared rename. Later commits wrote over
   both texts (`ff7d63f23e`, `c9de4d9379`, `agents-catalog.ts:747-776`).
2. `docs/research/features/tool-selection.md`: `generate_video` and
   `generate_speech` are in `CORE_TOOLS`
   (`server/drivers/agents-tool-groups.ts:36`). The window always gets the
   `images` switch (`server/index.ts:11530`). When a list is still over its
   budget, the media tools take short descriptions
   (`server/tool-schema-profile.ts:439-458`).
3. `docs/research/features/write-only-secrets.md`: a media tool asks for
   `geminiTtsKey`, `openrouterApiKey`, `openaiApiKey`, `xaiApiKey` or
   `modelgoApiKey`. Each card saves the key at the place that the
   connection reads (`packages/phone-protocol/src/credential-request.ts:188-227`).
   The label of `geminiTtsKey` is still "Gemini speech API key" (`:33`).
4. `docs/research/features/security-model.md`: since v0.1.194 the strip of
   secrets from a child process removes each letter case of a name
   (`server/credential-env.ts:59`, `:69-75`, commit `29c1044b86`). Before,
   an `omb_openai_image_key` spelling in a copied Windows environment
   probably reached each engine process. Themes "A secret or an access
   right in the wrong place" and "Process control on Windows".
5. `docs/research/features/bot-api.md`: since v0.1.194 a Bot API call can
   send one image of at most 5 MiB, and a reply lists at most 8
   attachments that the caller can download
   (`server/bot-api-host.ts:34`, `:134-138`, `:358-380`).
6. `docs/research/features/avatars.md`: the facts of this update are in
   the avatars section "Changes up to `26a102f16` (v0.1.195)".

## New proposals from the update to `2bd09a761d` (v0.1.197)

The update read the owned commits of batch 21 in `26a102f16..2bd09a761d`
(v0.1.196 and v0.1.197, both published on 2026-12-05). The research file
has the facts in its section "Changes up to `2bd09a761d` (v0.1.197)". Each
line of the reference here is at `2bd09a761d` (the tag v0.1.197), unless a
line names another commit. The agent numbered the proposals with the
prefix YB. The main session gives the P-numbers.

These two proposals are about pictures that a bot reads, not pictures that
it makes. They belong with the choice of the model of a bot. They are here
because the owned commit `f655fd89e6` came to this file.

- **P1582 (with the model choice of a bot, the author chooses the step). An optional
  image route is checked when it is set and when a turn uses it.**
  - Kind: better than the reference.
  - **Problem in the reference:** the route `imageModelSelection` is
    checked only when the patch body has the field
    (`server/routes/bot-patch.ts:247-268`). A later change of the main model
    (`:246`) or of the approval level (`:632-639`) keeps a route that no
    longer passes. A renamed engine leaves the route on an id that does not
    exist, because `renameInstances` does not move it
    (`server/store.ts:1653-1683`), while a retired engine clears it
    (`:1700`). A team import drops it (`server/team-backup.ts:185-193`,
    `:186-194` at `551b3a887f`). No
    release names this problem. No turn reads the field yet.
  - What:
    1. A typed field `image_model: Option<ModelSelection>`.
    2. A set needs the driver capabilities "images" and "native image
       input", the workspace and tools rule of a backup engine, and the
       bot's approval level.
    3. A change of the main model, of the approval level or of an engine
       id that breaks the route clears or moves it in the same
       transaction, with its event.
    4. At the turn, the runtime checks the route again. When it fails, the
       turn runs on the main model and records a typed reason, not an
       error.
  - Source: `server/routes/bot-patch.ts:240-270`;
    `server/store.ts:1653-1700`; `packages/phone-protocol/src/wire.ts:303`.

- **P1583 (security, with the trust rules of the bot settings). Each field
  that moves a bot's turns to another engine is a widening of trust.**
  - Kind: better than the reference.
  - **Problem in the reference:** a new `fallback` entry is "loosened"
    (`server/routes/bot-patch.ts:701-702`), and a plain local caller cannot
    add it while a bot works (`:720-727`). A new `imageModelSelection` is not
    in that list (`:691-718`), but it also puts turns on another engine. No
    release names this problem. The nearest theme is "A secret or an
    access right in the wrong place".
  - What: one function lists the fields that choose an engine for a turn:
    the main model, the backups and the image route. The trust check uses
    that list. A test fails when a new field of that kind is not in it.
  - Source: `server/routes/bot-patch.ts:691-727`.

## New proposals from the update to `68e42e6e61` (v0.1.198)

The update read the owned commit `b376a3cea9` (#8669) of the range
`2bd09a761d..68e42e6e61` (v0.1.198, published on 2026-12-06). The
research file has the facts in its section 3.27, "Changes up to
`68e42e6e61` (v0.1.198)". Each line of the reference here is at
`68e42e6e61` (the tag v0.1.198). The proposals have the prefix ZD of
worktree `update-link-apps-198`. The main session gives the P-numbers.

These proposals are about pictures that a bot reads, not pictures that it
makes. They belong with the choice of the model of a bot, as P1582 and
P1583 do.

- **P1642 (with P1582, the author chooses the step). A
  failed start of the image route never changes the thread's model.**
  When the engine of the route does not start, the turn runs on the main
  model when it can take pictures, as a fallback with a typed reason.
  Else the turn fails with a typed refusal. The thread keeps no model of
  its own from this.
  - Kind: better than the reference.
  - **Problem in the reference:** after a start that fails, the backups
    come from the bot's main model, not from the image route
    (`server/index.ts:8408-8409`). A backup is checked for the folder and
    the tools only, not for the picture flags (`:8426-8428`). When it
    runs, `switchTaskModel` gives the thread a model of its own with
    `rewound: true` (`:8432-8434`). A thread's own model wins over the
    route (`server/image-route.ts:34`). This needs a bot with a backup:
    its own list, or the backup of Automatic recovery when that is on
    (`server/automatic-recovery.ts:10-13`). With no backup the turn fails
    with one row. So for such a bot, one failed start, for example
    a brief sign-in problem of the image engine, turns the route off for
    that thread for good (derived, not run). The release problem: "Sign-in
    to an engine, and engine CLIs that change" (v0.1.178: "a brief
    sign-in hiccup no longer counts as signed out or hands the chat to
    the backup engine").
  - What: the route is a field of one turn, not of the thread. The
    recovery of a routed turn chooses between the route and the main
    model only, and writes no thread model.
  - Source: `server/index.ts:8352-8440`;
    `server/image-route-turn.ts:13-33`.

- **P1645 (with P1582). A room turn with a picture uses
  the same route choice as a direct turn.**
  - Kind: better than the reference. A judgment call: no release problem
    names it.
  - **Problem in the reference:** only `beginTurn` reads the route
    (`server/index.ts:7486`). A room turn starts from `bot.modelSelection`
    (`:9486`, `:9489`) and reads the pictures of the turn (`:9587-9595`).
    So the same picture goes to the image model in a direct chat and to
    the main model in a room. When the main model cannot take pictures,
    a room turn gets no picture input (derived, not run).
  - What: one function of the runtime chooses the engine of a turn from
    the thread, the bot and the pictures, for each kind of turn. A test
    covers a direct turn and a room turn.
  - Source: `server/image-route.ts:31-49`; `server/index.ts:9441-9600`.

### Notes from v0.1.198 for proposals that exist

- **P1582.** Point 4 now follows the reference: a turn with a picture
  checks the route again, falls back to a main model that can take
  pictures with an activity row, or gives a 409 with `code:
  "image_route"` (`server/image-route.ts:31-49`;
  `server/image-route-turn.ts:20-32`; `server/index.ts:7551`, `:7549` at
  `551b3a887f`). The
  reason of a fallback is not stored. The gaps of P1582 are now live: a
  renamed engine leaves the route on an id that does not exist
  (`server/store.ts:1653-1683`), so each picture turn falls back or is
  refused (`server/image-route.ts:43`). Points 1 to 3 of P1582 stay
  open.
- **P1583.** No change. A new image route is still not a "loosened"
  trust change (`server/routes/bot-patch.ts:691-727`, the same lines as
  at `2bd09a761d`).

**Lines that moved.** `server/routes/bot-patch.ts`, `server/team-backup.ts`
and `packages/phone-protocol/src/wire.ts` do not change in this range.
`server/store.ts` changes only in place, so `:1653-1700` do not move.

## New proposals from batch 23 (catch-up to `68e42e6e61`)

The catch-up of batch 23 applied the notes of batches 20 to 22 that name
this plan. The research file has the facts in its section 3.28. Each line
of the reference here is at `68e42e6e61` (the tag v0.1.198). The
proposals have the prefix ZH of group `images`. The main session gives
the P-numbers.

- **P1664 (with P1516, the step of the first adapter whose engine
  makes pictures). A driver reads a picture that its engine names only
  from a folder that the driver owns.** When an engine reports a picture
  as a file path, the driver reads the file only when it is a regular
  file of a picture type, inside a folder that the driver names, and of 1
  byte to the image limit. The driver opens the file with no link
  following and checks the open file, not the path. The bytes then go to
  the one check of P1516 and to the check of the type from the bytes.
  - Kind: better than the reference.
  - What the reference does: the CLI engine came back in v0.1.196
    (`9364a21d41`). Its picture tools save a JPEG under its session folder
    and report the path (`server/drivers/acp/grok-media.ts:1-7`).
    `readEngineImage` reads the path only when it is absolute, has a
    picture extension, is a regular file and not a link, has a real
    parent folder named `images` inside a real root, and is 1 byte to
    `IMAGE_MAX_BYTES` (`grok-media.ts:38-61`). The comment says: "a path
    in a tool's output is the engine's word, not a permission"
    (`:33-36`). An http link is never fetched (`:72-89`). The picture
    then goes through `engineImages.land` (`server/index.ts:6369`).
  - **Problem in the reference:** the checks use the path, and then the
    file is opened again by its real path with `openSync(real, "r")`
    (`server/drivers/acp/grok-media.ts:42-50`). That open follows a link.
    The engine owns its session folder, so it can put a link in place of
    the file after the check. The server then reads a file outside the
    folder, up to the image limit (derived, not run). No test covers this
    swap (`server/drivers/acp/grok-media.test.ts:61`).
  - The path checks do not apply to the images that the tool content
    carries (`grok-media.ts:80-81`, `:96-97`). These images get only the
    checks after the read (`server/index.ts:6366-6371`). So this proposal
    covers the file read only.
  - What: a function in `bot-engine` takes the reported path and the
    folders of the driver. It opens the file once with `O_NOFOLLOW`, then
    checks the open file: a regular file, its size, and its real path
    inside a folder of the driver. It returns a typed refusal, never an
    untyped error. The driver states with a capability flag that its
    engine makes pictures (`AGENTS.md`: engine behaviour is gated by
    capability flags). A test puts a link in place of the file and gets a
    refusal.
  - Why: a path from an engine is model output. Our rule is that model
    output is never a permission. The release problem: "A secret or an
    access right in the wrong place" (v0.1.182, each bot reaches only its
    own sign-in).
  - Source: `server/drivers/acp/grok-media.ts:20-61`, `:91-100`;
    `server/drivers/acp/tool-items.ts:16-34`; `server/index.ts:6369`.

### Notes from batch 23 for proposals that exist

- **P1516.** A second engine now makes pictures itself. The CLI engine
  reads them through the hook `toolMedia` (`server/drivers/acp/core.ts:206`,
  `server/drivers/acp/grok.ts:636`), and they pass the same checks
  (`server/index.ts:6369`). Its off switch for a turn sets three engine
  variables, and also turns off its video tool
  (`server/drivers/acp/grok.ts:277`, `:642-644`). The turn field is
  `noEngineImages` (`server/contracts.ts:141-143`). The ACP core passes it
  to each adapter (`server/drivers/acp/core.ts:228`, `:892`). So the
  capability flag of P1516 must name the off switch too.

## New proposals from batch 24 (up to `741b0e8684`)

The research file has the facts in its section "Changes up to
`741b0e8684` (after v0.1.198)". Each line of the reference here is at
`741b0e8684` (upstream `main` of 2026-12-07, after the tag v0.1.198).
The proposals have the prefix WT-E of this worktree. The main session
gives the P-numbers.

- **P1734 (with P1337 and P1340, the step of P1337). The daily image cap
  is a setting with the default of the reference.** The cap is a field of
  the image settings, with the default 100 and a range that the
  settings check refuses outside of. The count of the day stays as P1340
  says.
  - Kind: a judgment call. It answers no problem of `changelog.md`
    section 5, so the author can keep the reference.
  - What the reference does: the cap is the constant `IMAGE_DAILY_CAP`
    (`server/image-daily-cap.ts:9`). Its page says "There is no setting
    for it." (`docs/image-generation.md:34`). Commit `46c0940a3c` (#8831,
    after v0.1.198) changed it from 50 to 100.
  - Problem in the reference: a person cannot change the cap. A person
    whose bots need more than 100 images in a day waits for a new release.
    A person who wants a lower bill cannot lower it, and the cap is the
    guard against "a bot left looping" that runs "up the image key's
    bill" (`server/image-daily-cap.ts:1`). The change of `46c0940a3c`
    doubled the most that such a loop can spend in one day, for each
    installation, with no choice for the person.
  - Options:
    - (a) Follow the reference: a constant of 100 (recommended if we
      follow the reference by default).
    - (b) A setting `imageGen.dailyCap`, default 100, range 1 to 1,000.
      The clip tool already has a daily dollar cap that the person sets
      (`server/routes/video-tools.ts:29`, `:146-147`), so the media tools then
      have the same kind of control.
  - Why: the cap protects the person's money. The person, not a release,
    then decides how much a bot can spend.
  - Source: `server/image-daily-cap.ts:1-10`, `:26-27`;
    `server/routes/image-tools.ts:27`, `:187`, `:275`;
    `docs/image-generation.md:32-35`.

### Notes from batch 24 for proposals that exist

- **P1340 and P1513.** The cap is 100 since `46c0940a3c`
  (`server/image-daily-cap.ts:9`). The problem text of each now says 100.
  The problem of P1340 does not change: a damaged count file still reads
  as no images (`server/image-daily-cap.ts:36-40`, test
  `server/image-daily-cap.test.ts:48-52`). The problem of P1513 doubles:
  one person's message can now make up to 100 saved images.

## Update to `551b3a887f` (v0.1.199 and after)

The research file has the facts in its section "Changes up to
`551b3a887f` (v0.1.199 and after)". Each line of the reference here is at
`551b3a887f`. No commit of `741b0e8684..551b3a887f` changes image
generation, clips, voiceovers or the image route. So no open proposal
changes, and this update adds no new proposal.

- **P1338.** Still true. The setting `ai.images` still lets a bot write
  `customUrl` with the tier "safe"
  (`server/app-settings/registry-config.ts:77`,
  `server/app-settings/registry.ts:153`). Commit `d7ece5d3b3` moved the
  entry to `:74-81`. The person-only comment of `ai.routing` is now `:62`.
  `registry.ts:256-257` does not move.
- **P1518.** The fit steps are now `server/tool-schema-profile.ts:449-457`
  (short descriptions) and `:458-468` (the drop of
  `additionalProperties`). Commit `db1507639c` adds one more step to the
  Gemini fit: an enum that holds a value other than a string is left out
  (`:347-351`, `:362`). The media tools have only string enums, so their
  size does not change.
- **P1582.** A team import still drops the image route
  (`server/team-backup.ts:186-194`). The other cites of P1582 do not move
  (`server/routes/bot-patch.ts`, `server/store.ts` and
  `server/image-route.ts` do not change in the range).
- **P1642 and P1645.** Still true. Each cite of `server/index.ts` moves by
  -1: the backup after a failed start is `:8407-8408`, its check
  `:8425-8427`, `switchTaskModel` `:8431-8433`, and the room turn
  `:9485`, `:9488`, `:9586-9594`. Only `beginTurn` calls
  `chooseImageRoute` (`server/index.ts:7484`).
- **P1664.** No change. `server/drivers/acp/grok-media.ts` does not change.
- **P1734.** No change. `IMAGE_DAILY_CAP` is still `100`
  (`server/image-daily-cap.ts:9`).

## Update to `3597bf62b6` (v0.1.200 and v0.1.201)

The research file has the facts in its section "Changes up to
`3597bf62b6` (v0.1.200 and v0.1.201)". Each line of the reference here is
at `3597bf62b6`. No commit of `551b3a887f..3597bf62b6` changes image
generation, clips, voiceovers or the image route. So no open proposal
changes its problem, and this update adds no new proposal.

- **P1338.** Still true. `server/app-settings/registry-config.ts` and
  `server/app-settings/registry.ts` have no diff in the range.
- **P1338 (added in the batch 26 catch-up).** The cites at `3597bf62b6`:
  the setting `ai.images` is `server/app-settings/registry-config.ts:75-81`
  with `customUrl` at `:77`, the tier "safe" is
  `server/app-settings/registry.ts:153`, and the person-only rule for a
  provider address is `:257`. The key goes to
  `server/image-generation.ts:218-219` as a bearer token (`:439`). The
  lines `:127-128` and `:257` of the problem line are at `eb9059671`. A
  new limit of the problem: the `app_settings` tool writes only in the
  owner's own conversation, and at most 10 settings in one turn
  (`server/app-settings/host.ts:19`, `:168-171`). The field came with
  `2d5a53925f` (v0.1.158). The app settings plan has the same finding as
  P1856 (`docs/plan/app-settings.md` on `main`). The author can decide the
  two together. No new proposal.
- **P1582.** Still true. A renamed engine still leaves the route on an id
  that does not exist (`renameInstances`, `server/store.ts:1647`). The
  retire clears it (`:1694`). A team import still drops it
  (`server/team-backup.ts:189-197`). The check of a set is now
  `server/routes/bot-patch.ts:249-271`.
- **P1583.** A new fact for the list of fields that choose an engine. Since
  v0.1.201 the owner's paired phone may set `fallback` on a bot, but not
  `imageModelSelection` or `modelSelection`
  (`server/request-auth.ts:678-687`; `server/routes/bot-patch.ts:135`,
  `:140`; commit `372ee8c9fb`). So the reference now has a third list of
  bot fields, and the fields that move turns to another engine are in
  different places in each list. The one function of P1583 must also
  serve the rule of a paired device.
- **P1642 and P1645.** Still true. The backup after a failed start is
  `server/index.ts:8396-8397`, its check `:8414-8416`, `switchTaskModel`
  `:8420-8422`, and the room turn `:9481`, `:9484`, `:9582-9590`. Only
  `beginTurn` calls `chooseImageRoute` (`server/index.ts:7474`).
- **P1664.** No change. `server/drivers/acp/grok-media.ts` does not
  change.
- **P1734.** No change. `IMAGE_DAILY_CAP` is still `100`
  (`server/image-daily-cap.ts:9`).
