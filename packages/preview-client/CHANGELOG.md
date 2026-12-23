# @composely/preview-client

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

## 1.0.2

## 1.0.1

## 1.0.0

## 0.11.0

## 0.10.0

## 0.9.0

### Patch Changes

- [`7d4c00a`](https://github.com/composely/editor/commit/7d4c00a702a86ccfcf2dfd5da66096a02997d6d4) Thanks [@eldomagan](https://github.com/eldomagan)! - Fix position update timing when block DOM elements are replaced. Use requestAnimationFrame to defer position measurement until after browser layout is complete.

## 0.8.1

### Patch Changes

- [`6c542eb`](https://github.com/composely/editor/commit/6c542ebd5e2269888cad98c3f4480f99b4dfa6e6) Thanks [@eldomagan](https://github.com/eldomagan)! - Prevent click events on first block selection in inspector. When a clickable element (link, button, accordion) inside a block is clicked while inspector is active, the first click selects the block and prevents the action from executing. The second click (when block is already selected) allows the click to execute normally.

## 0.8.0

## 0.7.3

## 0.7.2

## 0.7.1

### Patch Changes

- [`959a468`](https://github.com/composely/editor/commit/959a468208e1ab8a69a4f895a07859f9845a8918) Thanks [@eldomagan](https://github.com/eldomagan)! - Improve inspector performance by properly managing observers lifecycle. ResizeObserver and MutationObserver are now disconnected when inspector is disabled and reconnected when re-enabled.

## 0.7.0

## 0.6.3

## 0.6.2

## 0.6.1

## 0.6.0

## 0.5.0

## 0.4.2

### Patch Changes

- [`d05cb1c`](https://github.com/composely/editor/commit/d05cb1c9d33a60d1a47112780419f1509b3227fd) Thanks [@eldomagan](https://github.com/eldomagan)! - Fix inspector element tracking when block root tag changes during updates. When morphdom replaces the root element (e.g., changing from h1 to h2), the inspector now properly updates its element references and re-attaches observers to track the new element.

## 0.4.1

## 0.4.0

## 0.3.1

## 0.3.0

### Patch Changes

- [`f5ada99`](https://github.com/composely/editor/commit/f5ada994be1072d6bbc775ed2186fc41e8a77191) Thanks [@eldomagan](https://github.com/eldomagan)! - Add automatic scroll to selected block in preview

  When a block is selected in the editor, the preview now automatically scrolls to keep the selected block visible using smooth scroll behavior with 'nearest' positioning to minimize unnecessary scrolling.

## 0.2.1

## 0.2.0

## 0.1.6

## 0.1.5

### Patch Changes

- [`4e9652c`](https://github.com/composely/editor/commit/4e9652c57214b72e8f7b8519fac8aead14297a4c) Thanks [@eldomagan](https://github.com/eldomagan)! - Fix block deselection sync issue

## 0.1.4

### Patch Changes

- [`6fbf803`](https://github.com/composely/editor/commit/6fbf803067b4bc7b6a56e9813fcb30b8ea7dc564) Thanks [@eldomagan](https://github.com/eldomagan)! - Sync block selection between layers panel and preview

## 0.1.3

## 0.1.2

### Patch Changes

- [`0a482b9`](https://github.com/composely/editor/commit/0a482b9e3af559ead260d9d82d8752ed34eb8e25) Thanks [@eldomagan](https://github.com/eldomagan)! - send page data message in load event instead of DOMContentLoaded

## 0.1.1

### Patch Changes

- [`6bd1a87`](https://github.com/composely/editor/commit/6bd1a87e50486464b177901ef7324380c750c4de) Thanks [@eldomagan](https://github.com/eldomagan)! - Move preview ready signal from window load to DOMContentLoaded event

  This ensures the preview client signals readiness earlier in the page lifecycle, improving initialization timing and reliability of the preview system.
