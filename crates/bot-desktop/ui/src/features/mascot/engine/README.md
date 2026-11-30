# Mascot engine

A copy of [Open Bot Avatar](https://github.com/DominikScholz/open-bot-avatar)
0.4.0, commit `323ce6ab8bc6b0bc9603a418ee3d91442e4996fc`, Copyright (c) 2026
Dominik Scholz, used under the MIT License (see `LICENSE`). Decision D24 of
[`docs/decisions.md`](../../../../../../../docs/decisions.md) says why we use it.

- `*.ts` is `packages/core/src/*.ts` of that commit: validation, volume,
  motion and SVG rendering, with no DOM. The upstream `index.ts` and
  `seams.ts` are not copied. Import each module directly.
- `dom/` is `packages/core/src/dom/`: the browser mount.
- We took the copy from the reference project, which vendors the same
  commit at `packages/phone-protocol/src/open-bot-avatar/` with the changes
  below. `NOTICE` names that path.

## Changes from upstream

These changes come with the copy. Apply them again when you update it.

1. Two more materials, `matte` and `metallic` (`types.ts`, `dom/mount.ts`,
   `dom/paint.ts`, `dom/fluffy/renderer.ts`, `dom/fluffy/shaders.ts`,
   `dom/fluffy/marks.ts`). They use the fluffy mesh and draw only the body
   pass, lit by `bareSurface` under the `finish` uniform.
2. The ribbons of `working` and `done` take six fixed rainbow palettes
   (`cometPalette` in `render.ts`), not shades of the body colour.
3. `renderAvatarSvg` writes no `<title>`, only `aria-label`, so no browser
   tooltip covers the tooltip of the bot row.
4. Comments in `motion.ts` and `effects.ts` that named an upstream pull
   request and a demo say "a reference animation".
5. `BASE_YAW` in `motion.ts` is `0.3`, not `-0.3`, so the resting ant
   faces right on screen, as the app icon does.

The reference also adds a smile under the eyes. We do not copy it: our ant
has no mouth (decision D23), as upstream.

## Type check

This folder has its own `tsconfig.json` with the settings of upstream. The
window's `tsconfig.json` refers to it and excludes it. Our code reads the
engine through its declarations, so our stricter rules
(`noUncheckedIndexedAccess`) still apply to our code.

## Update

1. Copy `packages/core/src` of the new commit over these files.
2. Apply the changes above again.
3. Change the version and the commit here, in `NOTICE` and in D24.
4. Run `pnpm typecheck`, `pnpm lint` and `pnpm build`.
