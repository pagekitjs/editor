# @composely/types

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

### Minor Changes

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

### Minor Changes

- [`b4edf64`](https://github.com/compose/editor/commit/b4edf64c5994c4b5341fb71604c24d89e9e0a27a) Thanks [@eldomagan](https://github.com/eldomagan)! - Add info field support to PropertyField. Property fields can now include an optional `info` property that displays helper text below the field to provide additional context and guidance to users.

## 0.9.0

## 0.8.1

## 0.8.0

### Minor Changes

- [`1e939d3`](https://github.com/compose/editor/commit/1e939d305f2cb66d759413d3938ac3c371933b3d) Thanks [@eldomagan](https://github.com/eldomagan)! - Add support for ghost/data blocks - blocks that exist in the editor data structure but are not rendered in the live preview. Ghost blocks serve as data holders (e.g., collection items) and can be selected in the layers panel to edit their properties, but no overlay is displayed in the preview since they have no DOM representation.

## 0.7.3

## 0.7.2

## 0.7.1

### Patch Changes

- [`865d3e1`](https://github.com/compose/editor/commit/865d3e1a6b28df019f346ebbeb31765d938c2702) Thanks [@eldomagan](https://github.com/eldomagan)! - Display loop icon for repeated blocks in layers panel. Repeated blocks now show an arrow-path icon instead of their default block icon, making it easier to identify blocks that are part of a repeating pattern.

## 0.7.0

### Minor Changes

- [`a18d794`](https://github.com/compose/editor/commit/a18d794b83d71277b9d5d038b37fdbff19a22f0a) Thanks [@eldomagan](https://github.com/eldomagan)! - Add copy and paste functionality for blocks. Blocks can now be copied and pasted within the editor. The copied block persists across page changes and can be pasted at any compatible location using the context menu.

## 0.6.3

## 0.6.2

### Patch Changes

- [`da52cd9`](https://github.com/compose/editor/commit/da52cd98d6e66cdfc61f36989c6a00091089ed15) Thanks [@eldomagan](https://github.com/eldomagan)! - Preserve child block metadata (name, static) when adding blocks from presets

  ```

  ```

## 0.6.1

## 0.6.0

### Minor Changes

- [`75955f8`](https://github.com/compose/editor/commit/75955f85852ae4a374799d6d781dd5c739ffb99d) Thanks [@eldomagan](https://github.com/eldomagan)! - Add support for private blocks that can only be children if explicitly listed

  This is useful for blocks that should only be used in specific contexts, such as:
  - `accordion-row` blocks that should only be children of `accordion` blocks
  - Tab panels that should only be children of tab containers
  - List items that should only be children of list containers

  Example:

  ```typescript
  {
    type: 'accordion',
    accepts: ['accordion-row'], // Explicitly accepts accordion-row
  }

  {
    type: 'accordion-row',
    private: true, // Can only be child of blocks that explicitly list 'accordion-row'
    accepts: ['*'], // But can accept any children itself
  }
  ```

## 0.5.0

## 0.4.2

## 0.4.1

## 0.4.0

### Minor Changes

- [`76e3dbe`](https://github.com/compose/editor/commit/76e3dbe736887a90005a8d5366f833730f86f974) Thanks [@eldomagan](https://github.com/eldomagan)! - Add responsive breakpoint support for property fields

  Implement responsive breakpoint functionality that allows property fields to have different values for different device presets. This enables users to customize block properties based on viewport sizes.

  Usage:

  ```ts
  {
    id: 'fontSize',
    type: 'select',
    label: 'Font Size',
    responsive: true, // Enable responsive mode
    default: '3xl',
    options: [...]
  }
  ```

  Values are stored in responsive format:

  ```ts
  {
    _default: '3xl',  // Base value
    tablet: '2xl',    // Tablet override
    mobile: 'xl'      // Mobile override
  }
  ```

## 0.3.1

## 0.3.0

### Minor Changes

- [`61eefa4`](https://github.com/compose/editor/commit/61eefa45d358abbfdc9c0c2a9d52263a436e170c) Thanks [@eldomagan](https://github.com/eldomagan)! - Add support for custom block names

- [`f2f0ecd`](https://github.com/compose/editor/commit/f2f0ecd68a0b3eaadf8676622788058f5fdc422d) Thanks [@eldomagan](https://github.com/eldomagan)! - Add conditional property field visibility with visibleIf rules

  **Example usage:**

  ```typescript
  {
    id: 'linkUrl',
    type: 'text',
    label: 'Link URL',
    visibleIf: {
      field: 'enableLink',
      operator: 'truthy'
    }
  }

  // Complex example with logical groups
  {
    id: 'borderRadius',
    type: 'number',
    label: 'Border Radius',
    visibleIf: {
      and: [
        { field: 'advancedOptions', operator: 'truthy' },
        { field: 'layout', operator: 'not_equals', value: 'simple' }
      ]
    }
  }
  ```

## 0.2.1

## 0.2.0

### Minor Changes

- [`01f3243`](https://github.com/compose/editor/commit/01f3243a863a540deee4c62afa36c4ce06121a5d) Thanks [@eldomagan](https://github.com/eldomagan)! - Add support for block presets - predefined configurations with properties and nested children

  **New Features:**
  - Block schemas can now define presets with custom properties and nested children
  - Presets appear as separate options in the blocks popover
  - Preset properties override schema defaults
  - Support for nested block hierarchies in presets
  - Optional preset metadata overrides (icon, category, description)

  **Changes:**
  - Added `BlockPreset` and `PresetChild` interfaces to `@composely/types`
  - Added `presets` field to BlockSchema
  - New `InsertBlockFromPresetCommand` for preset-based insertion
  - New `insertBlockFromPreset()` method on Engine and useBlocksEngine
  - Updated BlocksPopover to expand presets into individual options
  - BlocksList now handles BlockSchemaOption instead of BlockSchema directly
  - Updated engine updates watcher to include all descendants when inserting blocks with children

  **Example Usage:**

  ```typescript
  {
    type: 'container',
    properties: [...],
    presets: [
      {
        name: 'Heading and Text',
        description: 'Container with a heading and description',
        properties: { gap: 12 },
        children: [
          {
            type: 'text',
            id: 'heading',
            properties: { content: '<h2>Title</h2>' }
          },
          {
            type: 'text',
            id: 'description',
            properties: { content: '<p>Description</p>' }
          }
        ]
      }
    ]
  }
  ```

- [`2cef7d1`](https://github.com/compose/editor/commit/2cef7d1c9d555045c6ecac054607923f435febdb) Thanks [@eldomagan](https://github.com/eldomagan)! - Improve blocks popover with split preview layout
  - Implement split preview panel design with compact list on left and preview area on right
  - Display preview images when available in the preview area

## 0.1.6

## 0.1.5

### Patch Changes

- [`4e9652c`](https://github.com/compose/editor/commit/4e9652c57214b72e8f7b8519fac8aead14297a4c) Thanks [@eldomagan](https://github.com/eldomagan)! - Fix block deselection sync issue

## 0.1.4

### Patch Changes

- [`6fbf803`](https://github.com/compose/editor/commit/6fbf803067b4bc7b6a56e9813fcb30b8ea7dc564) Thanks [@eldomagan](https://github.com/eldomagan)! - Sync block selection between layers panel and preview

## 0.1.3

## 0.1.2

## 0.1.1
