# @composely/plugin-common-properties

## 1.3.0

## 1.2.0

### Minor Changes

- Redesign all common property fields with a cohesive dark visual-editor inspector UI and add new layout/spacing controls:

  - Add `Spacing` visual CSS box-model control (beveled margin + inner padding, unit cycling, linked sides, arrow-key stepping, reset).
  - Add `Flex` field with `container` (direction, wrap, justify, align, gap) and `child` (shrink, grow, stretch, auto) variants.
  - Add `Align` field with `text` (4-icon) and `box` (6-icon horizontal + vertical) variants.
  - Add `Layout` field with display mode (`block`, `flex`, `grid`, `none`), 6-icon alignment bar, and contextual Flex/Grid controls.
  - Upgrade `Textarea` to a mini rich-text editor (bold, italic, underline, strikethrough, bullet/ordered lists, inline link bar, clear formatting) with `variant: 'plain'` fallback.
  - Restyle `Text`, `Number`, `Range`, `Boolean`, `Select`, `Radio`, and `Color` to a unified dark inspector design system.

## 1.1.0

### Patch Changes

- Add atomic/bulk engine operations, schema `rejects` constraints, preview position metadata, and preview/editor reliability improvements:

  - **@composely/types**: Add `BlockSchema.rejects`, `BlockPosition`, `UpdatesEvent.changes.positions`, and host-defined index signature on `Block`.
  - **@composely/core**: Add `batch()`, `replacePage()`, `replaceRegion()`, and `patchBlocks()` on `Engine` and `useBlocksEngine`; add `rejects` pattern enforcement in `BlocksManager`; refactor commands to resolve live page references and preserve custom block fields; guard `onUnmounted` in `useBlocksEngine` when used outside component setup.
  - **@composely/editor**: Expose `batch()`, `replacePage()`, and `replaceRegion()` on `ComposeEditor`; emit `changes.positions` and handle `page:replace`, `region:replace`, `blocks:patch`, and repeated-context moves in `watchEngineUpdates`; clear selected block when removed or pruned; deduplicate inspector preview listeners and add `resolveOpenCategories` helper.
  - **@composely/preview-client**: Maintain an in-memory block cache (`getBlock()`), enrich `block.select` / `block.deselect` payloads with block metadata, and track viewport resizes and CSS transitions for selected block overlays.
  - **@composely/preview-client-html**: Use `changes.positions` for DOM placement, refresh children comment caches reliably, and clone `<script>` tags into executable script elements.
  - **@composely/plugin-common-properties**: Improve dark-mode text contrast in `Text`, `Textarea`, and `Number` fields and update Vite/DTS build config.

## 1.0.3

## 1.0.2

### Patch Changes

- [`3761cf1`](https://github.com/composely/editor/commit/3761cf1bcc68137d6da52413ea5c2ba1a61f14ee) Thanks [@eldomagan](https://github.com/eldomagan)! - Replace native HTML number input with Ark UI NumberInput component in Range field for consistency and better UX

## 1.0.1

## 1.0.0

## 0.11.0

## 0.10.0

## 0.9.0

## 0.8.1

## 0.8.0

## 0.7.3

## 0.7.2

## 0.7.1

## 0.7.0

## 0.6.3

## 0.6.2

## 0.6.1

## 0.6.0

## 0.5.0

## 0.4.2

## 0.4.1

## 0.4.0

## 0.3.1

## 0.3.0

### Patch Changes

- [`756b152`](https://github.com/composely/editor/commit/756b15291e71b408a3b22b70797cc667cfb79504) Thanks [@eldomagan](https://github.com/eldomagan)! - Replace Ark UI checkbox with native HTML checkbox and export field components

## 0.2.1

## 0.2.0

## 0.1.6

## 0.1.5

## 0.1.4

### Patch Changes

- [`c856c11`](https://github.com/composely/editor/commit/c856c112f0e431f532ea9088c8323dad39214c77) Thanks [@eldomagan](https://github.com/eldomagan)! - Add Number field component

## 0.1.3

## 0.1.2

## 0.1.1
