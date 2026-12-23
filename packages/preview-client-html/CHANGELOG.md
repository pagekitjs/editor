# @composely/preview-client-html

## 1.4.1

## 1.4.0

### Minor Changes

- bd0e964: Rewrite inline direct/rich-text editing as native schema-driven editing, fix `postMessage` cloning errors, enhance context menu/layers/shortcuts/responsive/clipboard, and expand documentation.

  ### New & Updated Changes
  - **`@pagekitjs/messenger`**: Catch `DataCloneError` in `WindowMessenger.send()` (e.g. Vue reactive Proxies) with JSON clone fallback; validate `event.source` and null/malformed `event.data`; add `destroy()` cleanup; add Vitest test suite.
  - **`@pagekitjs/types`**: Replace `DirectEditConfig`/`DirectEditableProperty` and `enable-direct-edit` with `DirectEditFormat`, `DirectEditCommand`, `SerializableRect`, `DirectEditFieldMap`, and `AccessibilityIssue`; add `locked` on `Block`, `inline`/`multiline`/`placeholder` on `PropertyField`, and `order`/`hidden` (plus widened `icon`) on `ContextMenuItem`.
  - **`@pagekitjs/preview-client`**:
    - Rewrite `DirectEditHandler` around `[data-edit]` markup inside `[data-block]`, `plaintext-only` vs. sanitized HTML editing, debounced `change` sync, paste sanitization, `document.execCommand` formatting commands, `focusout` handling, and `isElementLocked()`.
    - Add `sanitizeHtml`, `sanitizeUrl`, `scanAccessibility`, `contrastRatio`, and `relativeLuminance` exports.
    - Inject thin 6px scrollbars into the preview iframe (opt-out via `{ thinScrollbars: false }`).
  - **`@pagekitjs/preview-client-html`**: Skip morphdom updates for elements locked by an active inline edit (`isElementLocked`) to preserve caret position and focus.
  - **`@pagekitjs/editor`**:
    - Rewrite `DirectEditManager`/`useDirectEdit`/`DirectEditToolbar` with schema-derived editable metadata, `engine.batch()` commits, and optional minimal floating rich-text toolbar (`showDirectEditToolbar` / `ui.setShowDirectEditToolbar()`).
    - Add `enableAccessibilityPanel` / `ui.setAccessibilityPanelEnabled()` (disabled by default) and `AccessibilityPanel.vue`.
    - Slim `.Editor-UI-preview-wrapper` scrollbars and fix `PreviewCanvas.vue` resize/scroll reactivity with `ResizeObserver`.
    - Context menu: stop auto-selecting blocks on right-click, remove the `Select` item, add `Paste After` (hidden when clipboard is empty), add icons, and support `order` sorting and `hidden` filtering across providers.
    - Keyboard shortcuts: add `mod+d`, `delete`/`backspace`, `alt+arrowup`/`alt+arrowdown`, `arrowup`/`arrowdown`, and `mod+c`/`mod+v` (respecting `static` and `locked`).
    - Responsive overrides: add clickable per-breakpoint override chips, group override count badges, and active breakpoint editing banner.
    - Layers panel: add search filter (with ancestor context), lock/unlock toggle (`block.locked`), hide/show toggle, and double-click inline rename.
    - Cross-page / cross-tab clipboard persistence via `localStorage` (`pagekit:clipboard:v1`) and `storage` event sync.
    - Docs: add `CONTEXT_MENU.md`, `KEYBOARD_SHORTCUTS.md`, `EVENTS.md`, `I18N.md`, and `PACKAGES.md`; update `REAL_TIME_EDITING.md`, `PROPERTIES.md`, `CORE_API.md`, and `ADVANCED_USAGE.md`.

  ### Previous Commits Included for Release Notes
  - **`842f6dc`** (`@pagekitjs/plugin-common-properties`): Use Vue processor for `.d.ts` declaration generation.
  - **`af1ad6e`** (all workspace packages): Add `typecheck` scripts across all workspace packages and plugins.
  - **`92ad27c`** (all workspace packages): Update package repository URLs to `github.com/pagekitjs/editor`.
  - **`a407a3e`** (CI): Build workspace packages before running tests in GitHub Actions workflows.

## 1.3.0

## 1.2.0

## 1.1.0

### Minor Changes

- Add atomic/bulk engine operations, schema `rejects` constraints, preview position metadata, and preview/editor reliability improvements:

  - **@composely/types**: Add `BlockSchema.rejects`, `BlockPosition`, `UpdatesEvent.changes.positions`, and host-defined index signature on `Block`.
  - **@composely/core**: Add `batch()`, `replacePage()`, `replaceRegion()`, and `patchBlocks()` on `Engine` and `useBlocksEngine`; add `rejects` pattern enforcement in `BlocksManager`; refactor commands to resolve live page references and preserve custom block fields; guard `onUnmounted` in `useBlocksEngine` when used outside component setup.
  - **@composely/editor**: Expose `batch()`, `replacePage()`, and `replaceRegion()` on `ComposeEditor`; emit `changes.positions` and handle `page:replace`, `region:replace`, `blocks:patch`, and repeated-context moves in `watchEngineUpdates`; clear selected block when removed or pruned; deduplicate inspector preview listeners and add `resolveOpenCategories` helper.
  - **@composely/preview-client**: Maintain an in-memory block cache (`getBlock()`), enrich `block.select` / `block.deselect` payloads with block metadata, and track viewport resizes and CSS transitions for selected block overlays.
  - **@composely/preview-client-html**: Use `changes.positions` for DOM placement, refresh children comment caches reliably, and clone `<script>` tags into executable script elements.
  - **@composely/plugin-common-properties**: Improve dark-mode text contrast in `Text`, `Textarea`, and `Number` fields and update Vite/DTS build config.

## 1.0.3

### Patch Changes

- [`e1d0387`](https://github.com/compose/editor/commit/e1d03877e683b5d308a827c541330d232cad4507) Thanks [@eldomagan](https://github.com/eldomagan)! - Add element reference to block.insert.after event payload for consistency with block.update.after event

## 1.0.2

## 1.0.1

## 1.0.0

### Patch Changes

- [`668c3d9`](https://github.com/compose/editor/commit/668c3d90abcbbf6835c78be991d0896bad020500) Thanks [@eldomagan](https://github.com/eldomagan)! - feat: add region id support with name as display label

  This release adds support for optional `id` field on regions, allowing regions to have a unique identifier separate from their display name.

  ## Breaking Changes
  - **@composely/core**: Renamed `regionName` to `regionId` in all engine events (`block:insert`, `block:move`, `block:duplicate`, `block:remove`)
  - **@composely/core**: Engine methods now use `regionId` parameter instead of `regionName`
  - **@composely/types**: `EngineEvents` interfaces now use `regionId` and `sourceRegionId` fields

  ## New Features
  - **@composely/types**: Added optional `id` field to `Region` interface
  - **@composely/core**: Added `getRegionId()` helper function that returns `region.id || region.name`
  - Regions now support both `id` (unique identifier) and `name` (display label)
  - Automatic fallback to `name` when `id` is not provided for backward compatibility

  ## Migration Guide

  If you have custom code using the engine API:

  ```typescript
  // Before
  engine.insertBlock(block, { regionName: 'main' });

  // After
  engine.insertBlock(block, { regionId: 'main' });
  ```

  If you're listening to engine events:

  ```typescript
  // Before
  engine.on('block:insert', ({ regionName }) => {
    console.log(regionName);
  });

  // After
  engine.on('block:insert', ({ regionId }) => {
    console.log(regionId);
  });
  ```

  If you're defining regions in your page data:

  ```typescript
  // Before (still works)
  regions: [{ name: 'main', blocks: [] }];

  // After (recommended)
  regions: [{ id: 'main', name: 'Main Content', blocks: [] }];
  ```

## 0.11.0

## 0.10.0

## 0.9.0

### Minor Changes

- [`3a83938`](https://github.com/compose/editor/commit/3a839385af461944b668eafc74556cd98d7a9f04) Thanks [@eldomagan](https://github.com/eldomagan)! - Add CSS and JS effects injection with deduplication and execution tracking. CSS styles/links and JS scripts are injected only once, preventing duplicates. Script execution is tracked and a 'scripts.execution.complete' event is emitted with success/failure stats when all scripts finish loading.

## 0.8.1

## 0.8.0

## 0.7.3

## 0.7.2

## 0.7.1

## 0.7.0

## 0.6.3

### Patch Changes

- [`c9d6181`](https://github.com/compose/editor/commit/c9d6181fb8c2cc6bb5ecbe2797133b02779f7b3e) Thanks [@eldomagan](https://github.com/eldomagan)! - Fix repeated blocks not updating in preview when edited. All instances of a repeated block now update correctly when the block or its descendants are modified.

## 0.6.2

## 0.6.1

## 0.6.0

### Minor Changes

- [`7b7d9b9`](https://github.com/compose/editor/commit/7b7d9b9eea8b166aea81bbad42c97772c43682c4) Thanks [@eldomagan](https://github.com/eldomagan)! - Support children comment markers for blocks with nested DOM structures. Block renderers can now use `<!--BEGIN children: {blockId}-->` and `<!--END children: {blockId}-->` comments to specify where children should be inserted, enabling blocks with complex internal wrapper hierarchies to properly position their children.

## 0.5.0

## 0.4.2

### Patch Changes

- [`d05cb1c`](https://github.com/compose/editor/commit/d05cb1c9d33a60d1a47112780419f1509b3227fd) Thanks [@eldomagan](https://github.com/eldomagan)! - Fix inspector element tracking when block root tag changes during updates. When morphdom replaces the root element (e.g., changing from h1 to h2), the inspector now properly updates its element references and re-attaches observers to track the new element.

## 0.4.1

## 0.4.0

## 0.3.1

## 0.3.0

### Patch Changes

- [`f5ada99`](https://github.com/compose/editor/commit/f5ada994be1072d6bbc775ed2186fc41e8a77191) Thanks [@eldomagan](https://github.com/eldomagan)! - Add automatic scroll to selected block in preview

  When a block is selected in the editor, the preview now automatically scrolls to keep the selected block visible using smooth scroll behavior with 'nearest' positioning to minimize unnecessary scrolling.

## 0.2.1

## 0.2.0

## 0.1.6

## 0.1.5

## 0.1.4

## 0.1.3

## 0.1.2

## 0.1.1
