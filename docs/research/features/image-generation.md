# Image generation

The research of the feature "Image generation". It records how a bot of
the reference project makes a new picture with the tool `generate_image`,
changes a picture with the tool `edit_image`, and attaches the result to
its reply. Row `image-generation.md` of
[`reference-features.md`](../reference-features.md), part 59, group "no",
step "not planned". The reference project is the clone at commit
`eb9059671` (the tag v0.1.193). Four readers read four groups of files. The
lead checked the key findings against the code. This file covers the
backend only (`MEMORY.md`, 2026-12-02). Nobody read `src/`, `electron/`,
the locales or the styles for this file.

What this file adds to the research files that are complete:

- [`avatars.md`](avatars.md) records the **provider layer** that avatars
  and this feature share: the providers, the error table of one request,
  the backup rule, the custom URL check, the `imageGen` fields and where
  the keys are kept. It used the commit `e1cc6a290` and the update to
  `54a74441f`. No file of the provider layer changed after `54a74441f`
  (`git log 54a74441f..eb9059671` on those files is empty). This file does
  not repeat that work. It gives the current line numbers where a flow
  needs them, and it adds the parts that avatars do not use: the custom
  retry with `size: "auto"`, GIF output, edits, the detail level and
  Higgsfield.
- [`agent-tools.md`](agent-tools.md) has one row for the two tools in the
  catalog filter. This file adds how the flag is made, the size of the two
  tools in the tool list, and the bridged list.
- [`write-only-secrets.md`](write-only-secrets.md) names the image keys in
  the list of write-only secrets. This file adds how a bot can ask for the
  image key on a secret card, and how the `ai.images` setting can change
  where the custom key goes.
- New in this file:
  - the tool flows, the limit for each reply and the daily cap
  - the rule that only a person's turn can make an image
  - the parked images, and what a restart does to them
  - the images that the Codex engine makes itself
  - the Settings test route, and the tests of all of these

## 1. In short

A person sets an image **provider** in Settings. When the provider is
ready, each bot gets two tools: `generate_image` makes one new picture from
a text, and `edit_image` changes a picture in the bot's working folder. The
tool calls a route of the server. The server checks who started the turn,
counts the images, calls the provider over HTTPS, checks the bytes, and
saves the picture. The picture waits in memory, and it is attached to the
bot's reply when the turn ends.

Special terms, each one explained one time:

- **Provider**: an outside service that makes pictures: OpenAI, xAI,
  Gemini, OpenRouter, Higgsfield, or a **custom gateway** (any server that
  speaks the OpenAI Images API at an address that the person gives)
  (`shared/image-generation.ts:2`).
- **Base and backup** (the two **slots**): the provider that the server
  tries first, and an optional second provider (`server/image-generation.ts:162-180`).
- **"Never started"**: a flag on an error. It says that the provider did no
  work, so no money was spent. Only such an error lets the server try the
  backup (`server/image-generation.ts:145-151`).
- **Limit for each reply** (`maxPerTurn`): the most images that one turn
  can make, 1 to 10, default 4 (`shared/image-generation.ts:5`,
  `server/image-generation-config.ts:15`).
- **Daily cap**: at most 50 images in one local day for all bots of one
  installation, counted in a file (`server/image-daily-cap.ts:9-10`).
- **Person's turn** (`personTurn`): a turn that a person's own message
  started, or a room run that a person's request line started and that a
  guest does not drive (`server/index.ts:12747`). Only such a turn can make
  an image.
- **Parked image**: a picture that is saved on disk but is not in a message
  yet. The server keeps the list of parked files in a map in memory, with
  the key `<thread>:<turn>` (`server/index.ts:2269-2271`).
- **Internal capability**: the bearer token that the tool process of one
  turn uses to call the server. It ends when the turn ends
  (`server/index.ts:12742-12746`).
- **Tool group**: a set of tools that a person can switch off for one bot.
  `images` is a group with the two image tools
  (`server/drivers/agents-tool-groups.ts:16`).
- **GPT-Image-2.6**: the OpenAI models whose ID starts with
  `gpt-image-2.6-` (Sunburst and Flare). Only they take the **detail
  level** (`complexity`), GIF output and edits
  (`shared/image-generation.ts:10-12`).
- **Markup**: a transparent PNG with marks (circles, arrows) at the exact
  size of the picture. It shows the model where to change the picture
  (`server/image-generation.ts:55-64`).
- **Higgsfield**: a provider that the server reaches through Higgsfield's
  own remote MCP server, with an OAuth sign-in and no API key
  (`server/higgsfield-mcp.ts:8-9`, `:61-81`).
- **Codex native image**: a picture that the Codex engine makes with its
  own built-in tool. It does not go through the image tools of the
  reference project (`server/drivers/codex.ts:1015-1027`).

## 2. Files read completely

Group A, providers and the generate path:

| File | Lines |
|---|---|
| `shared/image-generation.ts` | 167 |
| `server/image-generation.ts` | 385 |
| `server/image-generation-config.ts` | 74 |
| `server/generated-image.ts` | 45 |
| `server/higgsfield-mcp.ts` | 303 |
| `docs/image-generation.md` | 112 |
| `shared/image-generation.test.ts` | 26 |
| `server/image-generation.test.ts` | 345 |
| `server/generated-image.test.ts` | 22 |
| `server/higgsfield-mcp.test.ts` | 250 |

Group B, the tools, the routes and the limits:

| File | Lines |
|---|---|
| `server/routes/image-tools.ts` | 191 |
| `server/drivers/agents-image-tools.ts` | 49 |
| `server/image-daily-cap.ts` | 59 |
| `server/routes/image-settings.ts` | 86 |
| `server/avatar-image.ts` | 82 |
| `server/provider-key-check.ts` | 135 |
| `server/routes/image-tools.test.ts` | 270 |
| `server/image-daily-cap.test.ts` | 52 |
| `server/image-daily-cap-persistence.test.ts` | 75 |
| `server/routes/image-settings.test.ts` | 142 |
| `server/image-generation.e2e.test.ts` | 160 |
| `server/drivers/agents-tool-groups.test.ts` | 87 |
| `server/tool-groups.e2e.test.ts` | 71 |

Group C, the wiring:

| File | Lines |
|---|---|
| `server/agents-turn.ts` | 138 |
| `server/drivers/agents-catalog-profile.ts` | 75 |
| `server/app-settings/registry-config.ts` | 233 |
| `server/agents-turn.test.ts` | 228 |

Group D, the catalog, the engines and the usage:

| File | Lines |
|---|---|
| `shared/usage-trace.ts` | 185 |
| `server/turn-images.ts` | 283 |
| `server/image-engines.ts` | 103 |

Read in ranges (partial):

| File | Lines | Ranges |
|---|---|---|
| `server/index.ts` | 15152 | 66-80, 210-220, 1790-1815, 2262-2300, 2755-2770, 6264-6300, 6325-6420, 6596-6626, 8985-8996, 11505-11558, 11917-11920, the image part of 12001, 12740-12750 |
| `server/config.ts` | 1191 | 1-20, 320-440, 640-781, 830-962 |
| `server/config.test.ts` | 2666 | 228-262, 885-932, 1718-1790, 1880-1900, 2210-2228 |
| `server/index.test.ts` | 15362 | 6575-6680, 6985-7035, 7060-7140, 13415-13480, 14720-14760 |
| `server/drivers/agents-catalog.ts` | 917 | 15-25, 520-540, 846, 855-917 |
| `server/drivers/agents-catalog-goldens/full.tools-list.json` | 2664 | 1460-1560 |
| `server/drivers/agents-catalog-goldens/bridged.tools-list.json` | 616 | 560-580 |
| `server/drivers/agents-catalog-goldens/profiles.json` | 2198 | 1287-1290, 1337-1338, 1729-1732, 1772-1773, 1795-1798, 1845-1846 |
| `server/drivers/agents-catalog-wire.test.ts` | - | 57, 66-68, 95-135, 308-318, 518-523 |
| `server/drivers/codex.ts` | 1573 | 160-205, 965-1040 |
| `server/drivers/codex.test.ts` | - | 105-125, 1320-1360 |
| `server/activity.ts` | 364 | 40-58, 60-115, 170-250 |
| `server/app-settings/registry.ts` | - | 25-66, 107-155, 248-262 (lead) |
| `server/credential-env.ts` | - | 1-12, 32-34 (lead) |
| `server/engine-install.ts` | 272 | 13, 45-55, 185-193 |
| `server/engine-updates.ts` | 421 | 18, 80-100, 270-280 |
| `server/image-engines.test.ts` | 220 | the names of the tests only |
| `server/attachments.ts` | - | 21, 23 |

`server/image-engines.ts` is not part of this feature. Its "image" is the
Docker image of a Cloud machine. The file chooses between the engine CLIs
in that image and the copies in the data folder, with the switch
`OMB_IMAGE_ENGINES` (`server/image-engines.ts:1-7`, `:16`). It has no
reference to the image tools.

## 3. How it works

### 3.1 The tools in the tool list of a turn

1. For each turn, `agentsIntegration` builds the host flags. The flag
   `imageGeneration` is `imageGenerationReady(cfg)` (`server/index.ts:1804`).
   A comment says: "Only advertises the tools; the routes behind them
   refuse regardless." (`:1802`).
2. `imageGenerationReady` is true when the base is set up, or when a
   backup exists and is set up (`server/image-generation.ts:192-195`). "Set
   up" means (`:186-190`):
   - custom: a valid URL and a model. The key is optional.
   - Higgsfield: signed in, and a model.
   - the others: a key and a model.
3. `agentsServerEnv` puts the flag in the environment of the tool process
   as `OMB_IMAGE_GENERATION` `"1"` or `"0"` (`server/agents-turn.ts:56`).
   The flag is the same for each kind of turn and in rooms. Meetings are
   off in rooms (`:57`), and computer selection is off in a conversation
   that bots drive (`:59`), but the image flag has no such rule.
4. The tool process reads the flag. Its default is off
   (`server/drivers/agents-catalog-profile.ts:70`).
5. The catalog keeps `generate_image` and `edit_image` only when the flag
   is `true` (`server/drivers/agents-catalog.ts:886`). Then it removes the
   groups that the person switched off for the bot (`:858`). The two tools
   are not in the list of tools that a room refuses (`:846`).
6. The window gets the `images` group as a switch only when generation is
   ready (`server/index.ts:11535`).
7. On a **bridged** engine (an engine that gets only a short list and
   finds other tools with `find_tool`), the two tools are not listed. Their
   names are in the description of `find_tool`
   (`server/drivers/agents-catalog-goldens/bridged.tools-list.json:571-572`).

Edge cases:

- The header of `server/agents-turn.ts:1-4` says that the tool list must
  depend only on the conversation, because a change of the list makes the
  provider bill the whole conversation again with no cache. But the flag
  is read again for each turn (`server/index.ts:1804`). A key that the
  person saves during a conversation adds the two tools at the next turn.
- The flag is for the whole installation. No setting turns the tools on
  for one bot only, except the `images` group switch.

### 3.2 A tool call reaches the server

1. The model calls `generate_image` or `edit_image`. `callImageTool` sends
   a POST to `/api/internal/images/generate` or `/api/internal/images/edit`
   with the internal capability (`server/drivers/agents-image-tools.ts:7-13`).
2. The body is `{ fromBotId, fromThreadId, ...args }` (`:10`). The model's
   arguments come last, so they can replace the two `from` fields. The
   route does not use them: it takes the thread from the capability
   (`server/index.ts:12747`).
3. The server finds the route in the chain of internal routes
   (`server/index.ts:12747`). It gives the route:
   - `threadId` from the capability.
   - `requireActive`, which throws 401 with `TURN_ENDED_REFUSAL` when the
     turn of the capability ended (`:12742-12746`).
   - `folders`: the file roots of the bot for that thread, without the
     attachment store, and the folder of its VM.
   - `personTurn`: `turnOrigin(capability).kind === "user"`, or a room run
     with a request message that a guest does not drive.
4. The route answers only POST on the two paths. Any other request goes on
   to the next route (`server/routes/image-tools.ts:171-172`).
5. It finds the live turn of the thread before it reads the body (`:173`).
6. It links an `AbortController` to the HTTP response. When the tool call
   goes away before the answer, the provider request stops (`:174-175`).
7. The client turns the answer into a tool result: `body.text`, or
   `body.error` with `isError: true`. With no error text it says "The
   image was not generated. Try again shortly."
   (`server/drivers/agents-image-tools.ts:12`).

### 3.3 The checks before an image is made

`generateImageForTurn` (`server/routes/image-tools.ts:81-128`), in this
order:

1. Parse the body. A bad body gives 400 "generate_image takes a prompt (1
   to 4000 characters), an optional aspect (1:1, 16:9 or 9:16) and an
   optional provider." (`:82-85`). The text does not name the GIF fields.
2. Not a person's turn: 403 with the text "Images are made only for a
   person's own message in a chat. This turn was started another way (a
   routine, a webhook, an app, a guest or a room goal's coordinator), so
   no image was made. Tell the person they can ask for the image in a
   chat." (`:22`, `:87`).
3. No live turn: 409 "This turn has not started yet or already ended, so
   the image could not be attached." (`:20`, `:88-89`).
4. The limit for each reply: `maxPerTurn` or 4. When the parked images plus
   the images in progress reach it: 429 "This turn already has N images,
   the most the person allows per reply. Send what you have." (`:90-93`).
   The images in progress count, so parallel calls cannot pass the limit
   (test `server/routes/image-tools.test.ts:115-130`).
5. The provider that the model names (`:95-104`):
   - Neither the base nor the backup: 400 "<Name> is not one of the
     person's image providers: the base is X and the backup is Y. Use one
     of those, or ask the person to change it in Settings."
   - Only one slot has it: that slot only, with no backup.
   - Both slots have the same provider: the normal order.
6. No provider named and nothing ready: 409 "Image generation isn't set up
   on this computer. Ask the person to choose an image provider in Settings
   → AI → Images (shown in Advanced mode)." (`:19`, `:105-107`). With a
   named provider this check does not run. The provider call then gives
   409 "Add an ... key first".
7. The daily cap: `reserve()` false gives 429 "Bots on this computer have
   made 50 images today, the most allowed in one day, so no image was made.
   Tell the person it starts again after midnight." (`:23`, `:109`).
8. Count one image in progress for the turn (`:111`).
9. Call `generateImage` (section 3.4). When it gives bytes, `made` is true
   (`:113-114`).
10. Attach the image to the turn (section 3.10). When the turn changed or
    ended: 409 `noTurn` (`:115`).
11. Success: 201 with the text "Image made by <Provider> (<model>)[, the
    person's backup image provider[, because the base failed: <reason>]].
    It will be attached to this turn's reply when the turn ends."
    (`:116-118`).
12. An error with a number status gives that status and its message. Any
    other error gives 500 "The image could not be saved on this computer.
    Try again shortly." (`:119-122`). A disk path in an error does not
    reach the model (test `:79-83`).
13. Always: settle the daily cap with `made`, and remove the image in
    progress (`:123-127`).

Edge cases:

- An image that the provider made, but that the turn could not take, still
  counts in the daily cap. The provider was paid, and the picture is lost
  (`:114-115`, `:124`).
- On the edit path, the server reads the two files from disk before the
  check of step 2 (`:181-182`).

### 3.4 The base and the backup

`generateImage` (`server/image-generation.ts:356-385`):

1. `slot: "fallback"` (the model named only the backup): no backup gives
   409 "No backup image provider is set". Else only the backup runs
   (`:367-370`).
2. Else the base runs (`:372`).
3. On an error, the server tries the backup only when a backup exists, the
   slot is not fixed to the base, and the error is "never started"
   (`:374`).
4. A backup success returns `usedFallback: true` and the base's reason as
   `baseError` (`:377`). The model sees that reason in the tool result.
5. When both fail, the error is "<backup reason>; the base first failed:
   <base reason>", with the backup's status (`:380-382`).

An error is "never started" in these cases:

- the slot is not set up (409, `:248`)
- Higgsfield gets an edit or a GIF (`:250`)
- a GIF or an edit on a model that is not GPT-Image-2.6 (`:259`, `:265`)
- no connection: `ECONNREFUSED`, `ENOTFOUND`, `EAI_AGAIN`, `EHOSTUNREACH`,
  `ENETUNREACH` (`:141`, `:295`)
- HTTP 401, 402, 403 or 429 (`:143`, `:316`).

A time-out, a 5xx, a 400 and bad image data stay on the base. The page of
the reference says why: the image "may already be made and billed"
(`docs/image-generation.md:75-78`).

### 3.5 One request to a provider

`generateImageWith` (`server/image-generation.ts:239-354`). The full error
table is in [`avatars.md`](avatars.md), section 3.5. The steps:

1. Not set up: the "missing" text of the provider, 409, never started
   (`:248`). The texts are in `PROVIDERS` (`:79-131`).
2. Higgsfield goes to `generateHiggsfieldImage` (section 3.9) (`:249-251`).
3. Headers: JSON, except multipart for an edit. `authorization: Bearer
   <key>` only when the provider has a key (`:256-257`). Each provider reads
   only its own key (`:90`, `:98`, `:105`, `:113`, `:127`).
4. The body has the model, the prompt and the fields of the provider
   (`:266-271`):
   - OpenAI: size from the aspect (1024x1024, 1536x1024, 1024x1536),
     quality `low` for an avatar draft, else `auto`, output WebP (`:77`,
     `:93`).
   - xAI: `response_format: "b64_json"` and `aspect_ratio` (`:100`).
   - Gemini, through Google's OpenAI-compatible route: `response_format`,
     `size` and `n: 1` (`:106-108`).
   - OpenRouter: `aspect_ratio` (`:115`).
   - Custom: `response_format`, `size` and `n: 1` (`:129`).
   - The detail level goes only to GPT-Image-2.6 (`:260`, `:270`).
5. Send with `redirect: "error"` and one signal: a time-out of 120 s, and
   the cancel of the tool call (`:280`, `:288-289`). The 120 s cover the
   first send, the custom retry and the read of the body. The backup gets
   a new 120 s.
6. Errors of the send (`:291-296`): cancelled gives 409 "Image generation
   was cancelled". A time-out gives 502 "Image generation timed out". Else
   502 "Could not reach <Name> image generation".
7. Custom only: the retry of section 3.6 (`:300-310`).
8. Not OK: "<Name> image generation failed (HTTP <n>, model <m>)", status
   401 for an upstream 401, else 502. The body of the provider is never
   returned, because it "can repeat authorization headers or signed URLs"
   (`:312-317`).
9. Read the body, at most 15 MiB by the header and by the stream
   (`:9`, `:198-232`).
10. Parse JSON. It must have `data[0].b64_json`. A URL in the answer is
    never fetched (`:331-346`).
11. Decode with `decodeGeneratedImage` (section 3.11). A GIF that nobody
    asked for, or any decode failure, gives 502 "<Name> returned invalid or
    oversized image data; expected PNG, JPEG, or WebP" (`:348-352`).

### 3.6 The custom retry with `size: "auto"`

1. A custom gateway answers "not OK" with a status that is not 401, 402,
   403 or 429. This includes a 400 and a 5xx (`server/image-generation.ts:301`).
2. The server drops the body and sends the same request one more time with
   `size: "auto"`. The comment says: "Some Custom gateways accept only size
   "auto" and reject every exact size" (`:300`, `:303-306`).
3. When the retry cannot connect, the first error stays. A cancel or a
   time-out ends the call (`:304-306`).
4. A retry that is OK replaces the first answer (`:308`).

Tests: `server/image-generation.test.ts:303-345`. OpenAI never gets the
retry (`:340-344`). The page of the reference does not name the retry.

### 3.7 `edit_image`

1. Parse `{ prompt (1 to 4000), image (1 to 1000), markup? (1 to 1000) }`.
   A bad body gives 400 "edit_image takes a prompt, the path of the image
   to change and, optionally, the path of a transparent PNG of marks drawn
   over it." (`server/routes/image-tools.ts:35-39`, `:178-180`).
2. Read each file with `readEditImage` (`:43-58`):
   1. `botFileSource` finds the path in the bot's folders. Outside them:
      "Only files in your working folder can be read. Save it there
      first." Not found: "Nothing was found at <path>." (`:47-50`).
   2. The type comes from the extension only: `.png`, `.jpg`, `.jpeg`,
      `.webp` (`:41`, `:52-53`).
   3. A folder is refused (`:54-55`).
   4. More than 10 MiB is refused (`:56`).
   5. The paths in the error texts are cut to 200 characters.
3. `markupProblem` checks the markup before any request
   (`server/image-generation.ts:55-64`):
   - It must be a PNG.
   - It must have transparency: colour type 4 or 6, or a `tRNS` chunk.
   - It must have the size of the picture, when the picture is a PNG.
4. The route calls `generateImageForTurn` with only `{ prompt }` and the
   two files. An edit has no aspect, no provider choice and no GIF
   (`server/routes/image-tools.ts:187`).
5. A model that is not GPT-Image-2.6 on OpenAI: 409, never started, "Editing
   an image needs a GPT-Image-2.6 model (Sunburst or Flare) on OpenAI"
   (`server/image-generation.ts:265`). So the backup can do the edit when
   it has such a model.
6. The request goes as multipart form data to
   `https://api.openai.com/v1/images/edits`, with the file `image` and the
   file `markup.png`, and with no size (`:92`, `:272-278`).

### 3.8 Animated GIF

1. The tool takes `format: "gif"`, `frames` (2 to 16) and
   `frameDurationMs` (20 to 2000) (`server/routes/image-tools.ts:26-33`).
2. Only GPT-Image-2.6 can make a GIF. Another model gives 409, never
   started (`server/image-generation.ts:259`).
3. The body gets `output_format: "gif"`, `frame_count` and
   `frame_duration_ms` (`:262-264`). The defaults "9" and "200" are only in
   the tool description (`server/drivers/agents-image-tools.ts:36-46`).
   The server sends no value when the model gives none.

### 3.9 Higgsfield

`generateHiggsfieldImage` (`server/higgsfield-mcp.ts:215-303`):

1. Ready only for an enabled HTTP server row at exactly
   `https://mcp.higgsfield.ai/mcp` with no query, hash or credentials, and
   with the OAuth state "signed-in" (`:61-81`). The backend is a variable
   of the module, set by `configureHiggsfield` (`:96-100`).
2. A deadline of 5 minutes for the whole job, and 120 s for each MCP call
   (`:13-14`, `:220-221`, `:250`). The 120 s of section 3.5 do not apply.
3. Open the MCP client. On HTTP 401 it asks one time if the token was
   refreshed, and tries again (`:227-243`). The client starts with the
   product name of the reference project (`:232`).
4. Call `generate_image` with `{ model, prompt, count: 1, use_unlim:
   false, aspect_ratio }` (`:266-268`). An answer that offers the
   "unlimited" mode counts as a failure (`:260`).
5. Poll `job_status` (`:273-294`). The wait is `poll_after_seconds`, kept
   between 1 and 15 s, default 3 s. A failed poll is tried again after 3 s.
   The third failure in a row ends the job (`:279-283`).
6. The end state (`:207-213`):
   - completed: the URL of the file. No URL: 502.
   - `nsfw` or `ip_detected`: 422 "Higgsfield's checks stopped this
     image".
   - `canceled` or `failed`: `failure(reason)`.
7. `failure` (`:114-124`): a text about credits gives 402 "out of credits",
   and a text about a plan gives 403. Both are "never started", so the
   backup can run. Else 502 with the reason. The reason has its links
   replaced by "[link]" and is cut to 300 characters (`:108-112`).
8. Download (`:142-192`): at most 3 redirects, each one checked by hand.
   Only HTTPS hosts `higgsfield.ai`, `*.higgsfield.ai` or one CDN host. At
   most 10 MiB. The bytes must be a known picture type.

Edge cases:

- A poll that fails with a sign-in 401 or with a credits or plan answer
  keeps "never started" after three tries (`:106`, `:116-121`, `:253-261`,
  `:279-283`). A job that ended as `failed` with a credits text does the
  same (`:211`). In these cases the backup can run after Higgsfield took
  the job. No test covers this. The only poll failure test uses a plain
  RPC error (`server/higgsfield-mcp.test.ts:88-93`).
- The job ID is only in memory. A restart during the poll loses the job.

### 3.10 The park and the landing of an image

1. `createImageToolRoutes` gets these from the composition root
   (`server/index.ts:2763`):
   - `liveTurn`: the current turn of the thread.
   - `images`: the number of images parked for the turn.
   - `park`: it writes the bytes with `saveImage`, then adds `{ kind:
     "image", path, mime }` to the map `turnAttachmentsByTurn`.
2. `imageTurn` (`server/routes/image-tools.ts:149-164`) calls
   `requireActive` and finds the live turn. `attach` calls `requireActive`
   again, and refuses when the live turn of the thread is not the turn of
   the start. So an image never goes to the reply of a later turn.
3. On `turn.completed` (`server/index.ts:6623`) and on `runtime.error`
   (`:6604`), `landParkedFiles` (`:6337-6343`):
   1. takes the parked files of the turn, and logs the files under other
      keys.
   2. runs `settleParkedFiles` with the secret redactor and the flag of a
      goal coordinator.
   3. deletes the files to discard.
   4. calls `landTurnFiles`, which adds the files as messages of that turn.
4. Parked files are also deleted when a provider turn is retired (a stall,
   a failed dispatch) and when a bot is deleted (`:2273-2300`, `:8993`).

Edge cases:

- The map is only in memory (`:2269`). After a restart in the middle of a
  turn, the file is on disk, but no message shows it, and the count of the
  limit for each reply starts at 0.
- The sweep of leftover files keeps the files that are in the map
  (`:11919`). After a restart the map is empty. Whether the sweep then
  deletes the file is not verified.

### 3.11 Images that the Codex engine makes itself

1. The Codex app server sends an `item/completed` with an item of type
   `imageGeneration`. When its status is not `failed` and its `result` is
   a string, the driver sends the event `assistant_image` with the base64
   data and the revised prompt as the alt text
   (`server/drivers/codex.ts:1015-1027`).
2. The driver does not use the `savedPath` of the item. The comment says to
   use "the bytes, never the provider-owned path" (`:1016-1017`).
3. The native log replaces the base64 with `[generated image omitted · N
   base64 chars]` and removes `savedPath` (`:181-192`).
4. A failed native generation sends nothing (`:1015`). It has no tool row,
   because its title is null (`:980-989`).
5. The server decodes the data with `decodeGeneratedImage`, saves it and
   parks it under the turn (`server/index.ts:6368-6375`):
   - The decoder accepts raw base64 or a data URL. It refuses more than
     `ceil(10 MiB / 3) * 4 + 8` characters, 0 bytes, more than 10 MiB, and
     bytes that are not PNG, JPEG, GIF or WebP. It never trusts the
     claimed type (`server/generated-image.ts:8-45`).
   - On an error it adds an activity row "generated image could not be
     attached — <reason>", cut to 160 characters (`server/index.ts:6376-6385`).
6. The images of a goal coordinator are dropped (`:6266-6271`). An
   `assistant_image` event is never sent live to the window (`:6293`).

Edge case: these images go around the person's-turn rule, the daily cap
and the check of the limit for each reply. The page of the reference says
that they "count toward Images per reply" (`docs/image-generation.md:62-64`).
In the code, that means only that they fill the same map, so
`generate_image` has less room (`server/index.ts:2763`).

### 3.12 The daily cap

`createImageDailyCap` (`server/image-daily-cap.ts:24-59`). The routes make
one cap for the whole server (`server/routes/image-tools.ts:167-168`).

1. `madeToday()` (`:31-40`):
   1. Find the local day `YYYY-MM-DD` from the time zone of the process
      (`:12-14`). A new day sets the count in memory to 0.
   2. Read `<data>/image-generation-day.json` each time. When its day is
      today and its count is larger, take it. Ignore any read or parse
      error.
2. `reserve()`: refuse when `madeToday() + held >= 50`. Else hold one place
   (`:43-47`).
3. `settle(made)` (`:48-57`): free the place. When the image was made, count
   it and write `{"day":"...","count":N}` with `writeFileAtomic`, mode
   `0600`. A failed write logs a warning with the path, and the count stays
   in memory only.

Edge cases:

- A damaged file reads as 0 images. The next image writes over it. So the
  cap opens (test `server/image-daily-cap.test.ts:48-52`).
- Removing the file does not lower the count in the same run of the server
  (test `server/image-daily-cap-persistence.test.ts:44-54`).
- An image held before midnight and made after it counts in the new day.
- Two server processes on one data folder have no lock between them.
- Avatars that a person makes in Settings do not count (`:2-3`).

### 3.13 The Settings routes

`createImageSettingsRoutes` (`server/routes/image-settings.ts:61-86`):

1. `POST /api/images/test` (`:80-84`): body at most 8192 bytes, `{
   provider }`. A bad provider gives 400. Else 200 with a verdict and
   `cache-control: no-store`. `testImageProvider` (`:40-59`):
   1. Higgsfield: signed in or `not_connected`.
   2. Custom with no valid URL: `no_url`, with no request. So the custom key
      never goes to the default address of OpenRouter (`:16-24`).
   3. No key: `no_key`.
   4. `checkProviderKey` (`server/provider-key-check.ts:89-135`): HTTPS or
      loopback HTTP only, `redirect: "manual"`, 10 s. It lists models, or
      calls `/api/v1/key` for OpenRouter. 401 or 403 gives `rejected`.
   5. OpenRouter only: check that the model of each OpenRouter slot exists,
      with no key, 10 s, `redirect: "error"`. 404 gives `model_missing`. An
      error gives `unreachable` (`:26-38`, `:48-57`).
   6. The verdict never has the key or the body of the provider (`:1`).
2. `GET /api/images/openrouter-models` (`:76-79`): the live catalog of
   OpenRouter image models, with the curated list first. When OpenRouter
   cannot be reached, the curated list only.
3. `POST /api/bot-defaults/avatar` (`:64-75`): the avatar preview. See
   [`avatars.md`](avatars.md). It has no daily cap and no limit for each
   reply.

The route does not read the auth of the request. The test calls it as an
admin (`server/routes/image-settings.test.ts:24`). [`avatars.md`](avatars.md)
section 3.5 records that a route not in `CLIENT_ALLOW` needs the admin
scope.

### 3.14 Save the settings and the keys

1. `PUT /api/config` with `imageGen` uses `imageGenPatchSchema`
   (`server/config.ts:386`, `:850`):
   - `maxPerTurn` 1 to 10. 11 is refused (`server/config.test.ts:247`).
   - A model ID with the shape of a key (`sk-`, `sk_`, `xai-`, `gsk_`,
     `AIza` and 12 or more characters) is refused: "This looks like an API
     key, not a model ID" (`server/image-generation-config.ts:10`,
     `shared/image-generation.ts:82`, `:146-148`).
   - A model ID with CR, LF or NUL is refused (`server/image-generation-config.ts:4-7`).
   - A custom URL goes through `normalizeImageGenerationUrl`
     (`shared/image-generation.ts:150-167`). The URL rules and the refused
     metadata addresses are in [`avatars.md`](avatars.md), section 3.8.
   - `fallback: null` removes the backup (`server/config.ts:863`).
2. `keepKeysOutOfImageModels` (`server/image-generation-config.ts:53-74`)
   compares each model field with each saved key, also the xAI and
   OpenRouter keys. A match in the patch gives 400. A match on disk is
   removed.
3. The server writes `config.json` atomically, mode `0600`, after a backup
   (`server/config.ts:953-954`).
4. Environment variables win over the file: `OMB_OPENAI_IMAGE_KEY`,
   `OMB_CUSTOM_IMAGE_KEY`, `OMB_GEMINI_IMAGE_KEY` (`:715-718`).
   `syncCredentialEnv` keeps them in step with a save, and `""` deletes the
   variable (`:759-768`).
5. With `?secretStorage=external` (the desktop store), the keys on disk are
   `""` (`server/index.test.ts:13453-13458`).
6. The three variables are removed from the environment of each engine
   process (`server/credential-env.ts:32-34`).

### 3.15 A bot changes the image settings

The setting `ai.images` of the app settings tools
(`server/app-settings/registry-config.ts:61-68`):

1. A bot can write `primary`, `fallback` (or `null`), `maxPerTurn` (1 to
   10), `complexity` and `customUrl` (at most 2048 characters). The object
   is strict, and `withoutKeys` removes the key fields (`:64`).
2. The write goes through `PUT /api/config`, so the checks of section 3.14
   run (`:1-2`, `:29-34`).
3. The tier is "safe" (`server/app-settings/registry.ts:153`). The change is
   applied at once, with a card and Undo. The card says "Image prompts go
   to the chosen provider, off this computer" (`:67`).
4. When a bot reads the setting, each field whose name has key, token,
   secret or password is removed (`:16-19`).

Edge case: the same files keep a key address for the person in two other
places:

- `ai.routing` leaves out `customBaseUrl` because "a custom endpoint's
  address is where its key goes, so only the person sets it" (`:55-56`).
- A provider address cannot be moved by a bot once a key is saved
  (`server/app-settings/registry.ts:256-257`).

`ai.images` has no such rule for `customUrl`. The saved custom key goes as
a bearer token to `<customUrl>/images/generations`
(`server/image-generation.ts:127-128`, `:257`). So a bot can move the custom
key to another HTTPS host, and the next image of a person's turn sends it
there. The URL check still refuses the metadata addresses, and plain HTTP
to a public host.

### 3.16 A bot asks for the image key

1. A bot calls `POST /api/internal/request-credential` with
   `credentialId: "openaiImageApiKey"`. The answer is 201, and the window
   shows a secret card. Its text says that the bot "can use it but never
   read it back" (`server/index.test.ts:6604-6629`).
2. A second request for the same key replaces the first card. A dismiss of
   the old card gives 409 (`:6986-7032`).
3. The phone saves the key as `PUT /api/config?secretStorage=external`
   with `{ imageGen: { key } }` (`:7127-7136`).

## 4. The data

### 4.1 The settings (`imageGen` in `config.json`)

The fields are in [`avatars.md`](avatars.md), section 4.3. At `eb9059671`
they are at `shared/image-generation.ts:64-77` and
`server/image-generation-config.ts:12-29`. The default models are at
`shared/image-generation.ts:14-16`. The curated model lists are at
`:30-57`: five OpenAI models, one xAI, one Gemini, eight OpenRouter and
four Higgsfield models.

### 4.2 The tool definitions

From `server/drivers/agents-image-tools.ts:15-49`:

| Tool | Field | Rule |
|---|---|---|
| `generate_image` | `prompt` | required, 1 to 4000 characters |
| | `aspect` | `1:1`, `16:9` or `9:16`. Square when absent |
| | `format` | only `gif` |
| | `frames` | integer 2 to 16 |
| | `frameDurationMs` | integer 20 to 2000 |
| | `provider` | `openai`, `xai`, `gemini`, `openrouter`, `higgsfield`, `custom` |
| `edit_image` | `prompt` | required, 1 to 4000 characters |
| | `image` | required, a path, 1 to 1000 characters |
| | `markup` | a path, 1 to 1000 characters |

Both tools have `additionalProperties: false`. The provider list is typed
out in the tool (`:44`), and it is not the constant `IMAGE_PROVIDERS`, so
the two lists can be different after a change.

Size in the tool list:

- The descriptions have 267 characters (`generate_image`) and 353
  characters (`edit_image`).
- In the golden lists, the profile `default` has 58 tools and 63,964
  bytes. `default+images` has 60 tools and 65,911 bytes, so the two tools
  add 1,947 bytes (`server/drivers/agents-catalog-goldens/profiles.json:1729`).
- A test keeps each profile within 2 % of its recorded size
  (`server/drivers/agents-catalog-wire.test.ts:97`, `:518-523`).

### 4.3 The day file

`<data>/image-generation-day.json`, mode `0600`, written atomically
(`server/image-daily-cap.ts:10`, `:53`):

```json
{"day":"2026-11-05","count":2}
```

### 4.4 A parked image

In memory only, in `turnAttachmentsByTurn` with the key
`<threadId>:<turnId>` (`server/index.ts:2269-2271`):

| Field | Value |
|---|---|
| `kind` | `"image"` |
| `path` | the file in `<data>/attachments/`, from `saveImage` |
| `mime` | `image/png`, `image/jpeg`, `image/webp` or `image/gif` |
| `fromTool` | `true` for an image that an MCP tool returned. Absent for the image tools and for Codex |

### 4.5 The verdict of the key test

`ImageProviderTest` (`shared/image-generation.ts:19-22`):

- `{ ok: true, check: "authentication" | "models", freeTier? }`
- `{ ok: false, reason: "no_key" | "no_url" | "not_connected" | "rejected" | "unreachable" | "unexpected", status? }`
- `{ ok: false, reason: "model_missing", model }`

### 4.6 Environment variables

| Variable | Use | Source |
|---|---|---|
| `OMB_OPENAI_IMAGE_KEY`, `OMB_CUSTOM_IMAGE_KEY`, `OMB_GEMINI_IMAGE_KEY` | the keys, which win over the file | `server/config.ts:715-718` |
| `OMB_IMAGE_GENERATION` | `"1"` lists the tools in the tool process | `server/agents-turn.ts:56` |
| `OMB_TOOLS_OFF` | the groups that the person switched off | `server/agents-turn.ts:61` |
| `OMB_FAKE_IMAGE_API_URL` | tests only: sets a custom provider | `server/image-generation.e2e.test.ts:42-43` |

## 5. The UI

Nobody read the UI (`src/`) for this file. This section has only what the
server sends to the window.

1. **The status of the settings.** `configStatus` sends `imageGen:
   avatarImageStatus(cfg)` (`server/index.ts:11554`). It goes in `GET
   /api/config` and in the `config` event (`:11633`, `:11998`). The comment
   says "Keys stay write-only" (`:11522`). The shape, from
   `server/index.test.ts:13449-13452` and `server/avatar-image.ts:20-41`:
   `provider`, `configured`, `model`, `primary` and `fallback` (each with
   `configured`), `ready`, `maxPerTurn` (4 by default), `complexity`,
   `customUrl`, `customModel`, and the booleans `openaiConfigured`,
   `xaiConfigured`, `customKeyConfigured`, `geminiConfigured`,
   `openrouterConfigured`.
2. **The switch for the tool group.** `toolGroups` has `images` only when
   generation is ready (`server/index.ts:11535`).
3. **The routes** of section 3.13, with their verdicts and the OpenRouter
   catalog.
4. **The tool results.** The texts of section 3.3 go to the model, not to
   the window.
5. **The picture.** It arrives as an attachment of a message of the turn,
   after the turn ends (section 3.10). A test downloads it with `POST
   /api/threads/:threadId/messages/:messageId/file` (`server/index.test.ts:14727-14744`).
6. **The activity feed.** `generate_image` and `edit_image` show under the
   app "Team" with the labels "Generate image" and "Edit image"
   (`server/activity.ts:102-103`, `:233`). A Codex image that cannot be
   attached adds an activity row (section 3.11).
7. **The usage trace.** The trace gives the icon `image` to the names
   `generate_image`, `edit_image`, `image_generation`, `imagegen` and
   `create_image` (`shared/usage-trace.ts:168`). The trace has no cost or
   count for images. Cost is only for a turn and a step, from tokens
   (`:62`, `:98-99`).

## 6. The tests

| Test file | What it proves |
|---|---|
| `server/routes/image-tools.test.ts` | Base and backup, the GIF, a named provider, a provider not in the slots, not set up, the limit for each reply with parallel calls, a freed place after a 500, the person's-turn refusal, the daily cap after a restart, no turn, bad bodies, no key in an error (`:44-181`). The route: a replaced turn, an expired capability, the person's-turn refusal, another path, a cancelled call (`:183-270`) |
| `server/image-daily-cap.test.ts` | The cap of 50, places in progress, the file after a restart, midnight, a damaged file reads as 0 (`:11-52`) |
| `server/image-daily-cap-persistence.test.ts` | A missing data folder: the cap holds in memory, the next write saves it, a deleted file does not lower the count, midnight, a larger count from another writer (`:22-75`) |
| `server/routes/image-settings.test.ts` | The OpenRouter catalog and its fallback, the avatar preview, the key test of each provider, no custom key with no URL (`:36-142`) |
| `server/image-generation.e2e.test.ts` | A real server: the backup makes the image and it lands on the reply (`:83-113`), no tools with no provider (`:115-121`), a room line of a person (`:133-142`), a room goal is refused (`:144-160`) |
| `server/drivers/agents-tool-groups.test.ts` | Each tool in one group, the switch of a group, `generate_image` off with all groups off, the token estimate of each group within 0.8 to 1.25 times bytes / 4 (`:32-87`) |
| `server/tool-groups.e2e.test.ts` | `toolGroups` has `images`, and the tools are listed (`:36-43`) |
| `server/image-generation.test.ts` | The slots, the detail level, the GIF, the edits and the markup, the body of each provider, the backup rules, the error texts, the custom retry (`:20-345`) |
| `shared/image-generation.test.ts` | The custom URL rules and the refused addresses (`:5-25`) |
| `server/generated-image.test.ts` | Raw base64 from Codex, a wrong claimed type, bad bytes (`:8-21`) |
| `server/higgsfield-mcp.test.ts` | The job, the poll waits, the end states, three failed polls, credits and plan, links removed from reasons, the download hosts, the size limit, the cancel, the exact address (`:58-250`) |
| `server/agents-turn.test.ts` | The same tool list for each kind of turn (`:50-54`). `generate_image` stays when other groups are off (`:89-104`) |
| `server/drivers/agents-catalog-wire.test.ts` | The two tools only with the flag, and nothing else changes (`:313-319`). The byte budget (`:97`) |
| `server/drivers/codex.test.ts` | A native image becomes `assistant_image` with no provider path (`:1326-1345`). The log has no base64 (`:1320-1324`) |
| `server/config.test.ts` | Key-shaped models refused, user and password in the URL refused, `maxPerTurn` 11 refused, `fallback: null`, environment variables win, the variables are removed from a child (`:236-259`, `:887-932`, `:1760-1784`, `:2213-2224`) |
| `server/index.test.ts` | The secret card for the image key (`:6604-6629`, `:6986-7032`), the status with no key (`:13427-13473`), the download of the picture (`:14727-14744`) |

No test covers these:

- the Higgsfield backup after a job that ran (section 3.9)
- the tools with the flag off in `server/agents-turn.test.ts`
- `edit_image` in the two end-to-end tests
- the response size limits and bad base64 in `server/image-generation.ts`
- the parked images after a restart.

## 7. Ours compared

We have no image generation. The feature is "not planned" in
[`docs/plan/README.md`](../../plan/README.md). Two plan files already
touch it:

- [`docs/plan/avatars.md`](../../plan/avatars.md) P720 proposes an
  `ImageProvider` trait in `bot-core`, with a `reqwest` implementation in
  `bot-desktop` or in a module that `bot-cli` connects. P712 and P713 add
  a cancel token.
- [`docs/comparison.md`](../../comparison.md) line 230 maps "HTTP calls to
  a provider, with a daily count on disk" to `reqwest`.

| Part | The reference project | Ours, if we build it |
|---|---|---|
| Providers and backup | `server/image-generation.ts`, `shared/image-generation.ts`, `server/higgsfield-mcp.ts` | `bot-core`: the `ImageProvider` trait and the backup rule as a pure function on a typed error. `bot-desktop` or `bot-cli`: the `reqwest` clients |
| Settings and keys | `server/image-generation-config.ts`, `server/config.ts:715-768` | `bot-core`, step 6 (settings, atomic writes, redaction) |
| The two tools | `server/drivers/agents-image-tools.ts`, `server/drivers/agents-catalog.ts:886` | Step 12: our own tools for engines as an MCP server |
| The route checks | `server/routes/image-tools.ts` | `bot-core`: a command with typed refusals for each check of section 3.3 |
| The daily cap | `server/image-daily-cap.ts` | `bot-core`: a row of the store (step 8), not a separate file |
| Parked images | `server/index.ts:2269`, `:2763`, `:6337-6343` | `bot-core`: rows of the store with the turn, written in the transaction of the image |
| Codex native images | `server/drivers/codex.ts:1015-1027`, `server/index.ts:6368-6385` | `bot-engine`: an item event of the driver, behind a capability flag |
| The tool group switch | `server/drivers/agents-tool-groups.ts:16` | Step 12, with tool selection (`tool-selection.md`) |

## 8. Where we can be better

Each point names its problem in the reference, and the theme of section 5
of [`changelog.md`](../changelog.md) where one applies.

1. **A bot can move where the custom image key goes.** Theme "A secret or
   an access right in the wrong place" (also v0.1.190, "Image endpoints
   refuse cloud metadata addresses"). `ai.images` lets a bot write
   `customUrl` with a "safe" tier (`server/app-settings/registry-config.ts:64`,
   `server/app-settings/registry.ts:153`). The key then goes to that host
   (`server/image-generation.ts:127-128`). The same files make this
   person-only for the routing endpoint and for the provider addresses
   (`registry-config.ts:55-56`, `registry.ts:256-257`). Better: a bot
   cannot change the address of a slot that has a saved key. The type of
   the setting leaves out the field.
2. **The parked images are only in memory.** Theme "State lost at a
   restart or a crash". The provider is paid and the daily cap counts the
   image, but after a restart no message shows it (`server/index.ts:2269`,
   `server/routes/image-tools.ts:114`). Better: one transaction writes the
   attachment row with its turn and the count of the day. At start, the
   recovery of the turn lands or removes these rows.
3. **The daily cap opens on a damaged file.** Themes "A file written over
   after a failed read" and "Usage and cost numbers corrected". A damaged
   file reads as 0, and the next image writes over it
   (`server/image-daily-cap.ts:34-38`, `:51-53`, test
   `server/image-daily-cap.test.ts:48-52`). With the count in the store
   (point 2), a read error is a typed error, and no write can follow it.
4. **A custom gateway can bill one image two times.** Theme "The same work
   done or delivered two times, or lost". The retry with `size: "auto"`
   runs after a 400 and after a 5xx (`server/image-generation.ts:300-310`).
   The page of the reference says that a 5xx "may already be made and
   billed" (`docs/image-generation.md:75`). Better: retry only on the
   answer that says the size is wrong, or let the person mark a gateway as
   "auto size only". This is a judgment call: the reference made this
   choice on purpose.
5. **Higgsfield can start the backup after its job ran.** Theme "The same
   work done or delivered two times, or lost". A credits or sign-in answer
   during the poll keeps "never started" (`server/higgsfield-mcp.ts:211`,
   `:279-283`). Better: an error after the job was sent is never "never
   started". The type of the error says the phase. Inferred from the code.
   No test shows it.
6. **The tool list changes when a key is saved.** Theme "The size of the
   tool list of one turn". The reference keeps the list fixed for a
   conversation for the cache (`server/agents-turn.ts:1-4`), but reads the
   image flag again for each turn (`server/index.ts:1804`). Better: the
   flag is fixed when the conversation starts, as the reference does for
   research and the local VM (`:1791`). The route refuses when nothing is
   ready. This is a judgment call. A new key then needs a new conversation.
7. **Codex native images go around the checks.** Theme "A secret or an
   access right in the wrong place" (the rule says "so nothing spends the
   image key unattended", `docs/image-generation.md:27-30`). A routine
   turn on Codex can make pictures with no person's turn and no daily cap
   (`server/index.ts:6368-6375`). They bill the ChatGPT plan, not an image
   key (`docs/image-generation.md:62-64`). Better: the same check of the
   person's turn and the limit for each reply for all images of a turn, in
   one function. This is a judgment call, because the cost is on another
   account.
8. **The provider list of the tool is typed two times.** No release
   theme. `server/drivers/agents-image-tools.ts:44` types the list, and
   `shared/image-generation.ts:2` has the constant. Better: one enum in
   `bot-protocol` makes the schema. This is a judgment call.
9. **The image is counted when the turn cannot take it.** Theme "Usage and
   cost numbers corrected". This is correct for the bill
   (`server/routes/image-tools.ts:114-115`), but the bot gets 409 and the
   picture is lost. Better: keep the bytes as a parked row and land them
   on the next reply. This is a judgment call.

The problems of section 5 of `changelog.md` that the reference has here:

| Theme | Here | Where |
|---|---|---|
| A secret or an access right in the wrong place | Yes: points 1 and 7. The rest is careful: one key for each host, no body in errors, no URL fetched, no redirect, key-shaped models refused, keys removed from engine processes, the person's-turn rule | sections 3.3, 3.5, 3.14, 3.15 |
| State lost at a restart or a crash | Yes: parked images, the Higgsfield job. The daily count is on disk | sections 3.9, 3.10, 3.12 |
| Usage and cost numbers corrected | Partly: no cost record for images. The trace shows only an icon. Codex images have no tool row | sections 3.11, 5 |
| The size of the tool list of one turn | Partly: two tools, 1,947 bytes, a switch, and a list behind `find_tool` on bridged engines. The flag can change during a conversation | sections 3.1, 4.2 |
| The same work done or delivered two times, or lost | Yes: points 4, 5 and 9 | sections 3.6, 3.9, 3.3 |
| A file written over after a failed read | Yes: the day file | section 3.12 |

## 9. Not verified

- How `turnOrigin` treats work handed on from a person's turn. The page of
  the reference says that such work can make an image
  (`docs/image-generation.md:27-28`). The code at `server/index.ts:12747`
  was read, but `server/peer-provenance.ts` was not.
- Whether the leftover sweep deletes a parked image file after a restart
  (`server/index.ts:11919`, `attachmentReferences` not read).
- What `settleParkedFiles` and `landTurnFiles` do in detail
  (`server/host/turn-attachments.ts` not read), and the shape of the
  attachment in the message.
- Whether `find_tool` on a bridged engine leaves out the two tools when the
  flag is off. Only the fullest bridged list was read.
- The Higgsfield backup after a job that ran: inferred from the code, with
  no test.
- Whether a terminal `failed` state of Higgsfield with a credits text
  occurs in practice.
- Whether a DNS name that points to a metadata address is refused when the
  request is sent. The URL check reads only the text.
- `withoutKeys` in `server/app-settings/registry.ts` was not read line by
  line. The strict object at `registry-config.ts:64` has no key fields.
- What `advertisedSchema` changes in the two tool schemas. The sizes come
  from the golden output.
- What `botFileSource` (`server/pages/bundle.ts`) allows for `edit_image`.
- The value of `TOOL_GROUP_TOKENS.images` (`shared/tool-groups.ts` not read).
- Whether the cost that an engine reports includes the Codex native image.
