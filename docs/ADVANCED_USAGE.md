# Advanced Usage Guide

This guide covers advanced capabilities across `@pagekitjs/core`, `@pagekitjs/editor`, `@pagekitjs/preview-client`, and `@pagekitjs/preview-client-html`—including schema constraints, atomic/bulk engine operations, custom editor plugins, and preview lifecycle integration.

## Table of Contents

- [Block Schema Rules & Custom Metadata](#block-schema-rules--custom-metadata)
  - [`accepts`, `rejects`, and `private` Blocks](#accepts-rejects-and-private-blocks)
  - [Special Block Flags (`static`, `ghost`, `repeated`)](#special-block-flags-static-ghost-repeated)
  - [Host-Defined Block Fields](#host-defined-block-fields)
- [Atomic & Bulk Engine Operations](#atomic--bulk-engine-operations)
  - [Batching History (`batch`)](#batching-history-batch)
  - [Undoable Page Replacement (`replacePage`)](#undoable-page-replacement-replacepage)
  - [Undoable Region Replacement (`replaceRegion`)](#undoable-region-replacement-replaceregion)
  - [Non-Undoable Block Patching (`patchBlocks`)](#non-undoable-block-patching-patchblocks)
- [Vue Composable (`useBlocksEngine`)](#vue-composable-useblocksengine)
- [Editor UI Customization & Plugins](#editor-ui-customization--plugins)
  - [Context-Aware Filtering & Dynamic Labels](#context-aware-filtering--dynamic-labels)
  - [Extending Header, Sidebar, Modals, and Property Fields](#extending-header-sidebar-modals-and-property-fields)
  - [Layout & Panel Configuration](#layout--panel-configuration)
- [Preview Client & HTML Rendering](#preview-client--html-rendering)
  - [Block Cache & Selection Events](#block-cache--selection-events)
  - [Position Metadata (`changes.positions`)](#position-metadata-changespositions)
  - [HTML Preview Client (`RawHtmlRenderer`)](#html-preview-client-rawhtmlrenderer)

---

## Block Schema Rules & Custom Metadata

### `accepts`, `rejects`, and `private` Blocks

Parent-child nesting rules are defined on `BlockSchema` and enforced by `BlocksManager.canBeChild(childType, parentType)`:

- **`accepts`**: Array of exact block types or glob patterns (`*`, `@theme/*`, `*-button`, `*card*`).
- **`rejects`**: Array of exact block types or glob patterns removed from what `accepts` allows. `rejects` takes precedence over `accepts`—including for `private` blocks—and has no effect when `accepts` is empty or omitted.
- **`private`**: When `true`, the block cannot match wildcard patterns in `accepts`; it can only be inserted if explicitly listed by exact type name in the parent's `accepts` array (and not excluded by `rejects`).

```typescript
import type { BlockSchema } from '@pagekitjs/types';

const schemas: BlockSchema[] = [
  {
    type: 'section',
    properties: [],
    accepts: ['*', '@theme/*'],
    rejects: ['section', '*-internal'], // Prevent nested sections and internal blocks
  },
  {
    type: 'accordion',
    properties: [],
    accepts: ['accordion-item'], // Explicit match allows private child
  },
  {
    type: 'accordion-item',
    private: true, // Cannot be dropped into generic containers with accepts: ['*']
    properties: [{ id: 'title', type: 'text', label: 'Title', default: 'Item' }],
    accepts: ['text', 'image'],
  },
];
```

### Special Block Flags (`static`, `locked`, `ghost`, `repeated`)

Blocks support structural flags that control editor and preview behavior:

| Flag | Purpose | Behavior |
| --- | --- | --- |
| `static: true` | Fixed layout blocks (e.g. header/footer slots) | Cannot be moved, duplicated, or removed by the user. |
| `locked: true` | User-locked blocks (toggled from the Layers panel) | Cannot be moved via drag-and-drop, edited inline, duplicated, or deleted via keyboard shortcuts. |
| `ghost: true` | Data-holder blocks not rendered directly in the preview DOM | Still editable in the sidebar; persistence/rendering layers can re-render the ghost block's parent when it changes. |
| `repeated: true` | Blocks rendered multiple times from a collection/loop | Moving a block inside or across a `repeated` ancestor marks the affected parent(s) as `updated` in `watchEngineUpdates` so preview clients skip optimistic single-element DOM moves and wait for a full server/template re-render. |

### Host-Defined Block Fields

The `Block` interface includes an index signature (`[key: string]: any`) so host applications can attach custom metadata (such as `repeated`, `templateKey`, or backend identifiers). Custom fields are preserved across copy, paste, presets, and `replaceRegion`.

---

## Atomic & Bulk Engine Operations

All bulk operations are available on `Engine` (`editor.engine`), and `batch`, `replacePage`, and `replaceRegion` are also exposed directly on `ComposeEditor` and `useBlocksEngine`.

### Batching History (`batch`)

Group multiple mutations into a single undo/redo step. Nested `batch()` calls flatten into the outermost batch, and if an error is thrown inside the callback, all commands executed within that scope are automatically reverted.

```typescript
editor.batch(() => {
  const heroId = editor.engine.insertBlock('hero', { regionId: 'main', index: 0 });
  editor.setBlockProperty(heroId, 'headline', 'Launch Faster');
  editor.setBlockProperty(heroId, 'ctaText', 'Get Started');
});

// Reverts all three operations in one step
editor.engine.undo();
```

> **Note:** `replacePage`, `replaceRegion`, and `patchBlocks` cannot be called inside an active `batch()` and will throw an error if attempted.

### Undoable Page Replacement (`replacePage`)

Unlike `engine.setPage(page)` (which replaces the page and clears undo history, intended for initial hydration or switching routes), `replacePage(newPage)` records a history command and emits `page:replace`.

```typescript
editor.replacePage({
  blocks: {
    'hero-1': {
      id: 'hero-1',
      type: 'hero',
      properties: { headline: 'Fresh Layout' },
      children: [],
    },
  },
  regions: [{ id: 'main', name: 'main', blocks: ['hero-1'] }],
});

// User can undo back to the previous page state
editor.engine.undo();
```

### Undoable Region Replacement (`replaceRegion`)

Replace all root blocks in an existing region from a declarative `BlockStructure[]` tree as a single undoable operation. The engine validates registered schemas, applies default property values, generates fresh block IDs, and emits `region:replace`.

```typescript
editor.replaceRegion('main', [
  {
    type: 'section',
    properties: { background: '#0f172a' },
    children: [
      { type: 'heading', properties: { text: 'Built with Pagekit' } },
      { type: 'button', properties: { text: 'Explore' } },
    ],
  },
]);
```

This is particularly useful for template presets, layout switchers, and AI-assisted page generation.

### Non-Undoable Block Patching (`patchBlocks`)

Use `engine.patchBlocks(blocks)` to merge externally resolved blocks (for example, after a server-side resolution pass or async hydration) into the live page without clearing or extending undo history:

```typescript
editor.engine.patchBlocks({
  'card-list': {
    id: 'card-list',
    type: 'card-list',
    properties: { source: 'featured' },
    children: ['card-1', 'card-2'],
  },
  'card-1': {
    id: 'card-1',
    type: 'card',
    parentId: 'card-list',
    properties: { title: 'Resolved Card 1' },
    children: [],
  },
});
```

Key semantics of `patchBlocks`:
- Each provided block replaces the existing block with the same ID wholesale (no deep merge).
- When a patched block drops IDs from its previous `children`, those dropped children and their entire subtrees are automatically pruned unless also present in the patch.
- Emits `blocks:patch` with `{ blocks, removed, previousPage, newPage }`.
- `ComposeEditor` automatically clears `ui.state.selectedBlockId` if the currently selected block is in `removed`.

---

## Vue Composable (`useBlocksEngine`)

For custom Vue UIs built directly on `@pagekitjs/core/vue`:

```typescript
import { useBlocksEngine } from '@pagekitjs/core/vue';

const {
  page,
  blocks,
  regions,
  insertBlock,
  setBlockProperty,
  replacePage,
  replaceRegion,
  patchBlocks,
  batch,
  undo,
  redo,
  canUndo,
  canRedo,
  destroy,
} = useBlocksEngine({
  blockSchemas,
  page: initialPage,
  autoSync: true,
});
```

`useBlocksEngine` automatically registers `onUnmounted(destroy)` when called inside a Vue component setup context, and safely skips lifecycle registration when called outside a component (e.g., in a store or test), where you can call `destroy()` manually.

---

## Editor UI Customization & Plugins

### Context-Aware Filtering & Dynamic Labels

Pass `blockLabelFunction` and `blockFilterFunction` to `createComposeEditor` to customize how blocks appear in the layers tree and which schemas can be inserted in a given context:

```typescript
import { createComposeEditor } from '@pagekitjs/editor';

const editor = createComposeEditor({
  el: '#editor',
  blockSchemas,
  blockLabelFunction(block, schema) {
    const textProp = schema?.properties.find((p) => p.type === 'text');
    const raw = textProp ? block.properties[textProp.id] : null;
    return typeof raw === 'string' && raw.trim() ? raw.trim() : '';
  },
  blockFilterFunction(schema, context) {
    // Only allow section-level blocks at the root of a region
    if (!context.parentId) {
      return Boolean(schema.meta?.isSection);
    }

    // Disallow nesting sections inside other blocks
    return !schema.meta?.isSection;
  },
});
```

### Extending Header, Sidebar, Modals, and Property Fields

Plugins receive `{ vueApp, editor }` and can register Vue components across every UI surface:

```typescript
import type { ComposeEditorPlugin } from '@pagekitjs/editor';
import PublishAction from './components/PublishAction.vue';
import MediaPanel from './components/MediaPanel.vue';
import ConfirmPublishModal from './components/ConfirmPublishModal.vue';
import ImagePicker from './components/ImagePicker.vue';

export const EDITOR_SYMBOL = Symbol('PAGEKIT_EDITOR');

export function createHostPlugin(): ComposeEditorPlugin {
  return ({ vueApp, editor }) => {
    // Provide editor to custom Vue components
    vueApp.provide(EDITOR_SYMBOL, editor);

    // Replace or add header actions ('left' | 'center' | 'right')
    editor.ui.removeHeaderAction('title');
    editor.ui.registerHeaderAction({
      id: 'publish',
      slot: 'right',
      render: PublishAction,
    });

    // Add custom sidebar panels
    editor.ui.registerSidebarPanel({
      id: 'media',
      title: 'Media',
      icon: MediaIcon,
      render: MediaPanel,
    });

    // Register modals (open with editor.ui.openModal('confirm-publish'))
    editor.ui.registerModal({
      id: 'confirm-publish',
      title: 'Publish changes?',
      size: 'lg',
      render: ConfirmPublishModal,
    });

    // Register custom property field renderers referenced by PropertyField.type
    editor.ui.registerPropertyField({
      type: 'image',
      render: ImagePicker,
    });
  };
}
```

### Layout & Panel Configuration

```typescript
// Align the properties panel to the left or right side
editor.ui.setAlignPropertiesPanel('right');

// Switch the block inserter between popover and side-panel mode
editor.ui.setBlocksDisplayMode('panel');

// Display toast notifications from plugins
editor.ui.toast({
  type: 'error',
  title: 'Failed to save changes',
});
```

---

## Preview Client & HTML Rendering

### Block Cache & Selection Events

`@pagekitjs/preview-client` runs inside the preview iframe, maintains an in-memory block cache seeded from `<script id="page-data" type="application/json">` and kept in sync via `pagekit.editor.updates`, and exposes inspector events:

```typescript
import { PreviewClient } from '@pagekitjs/preview-client';

const previewClient = new PreviewClient();

// Lookup latest block state at any time
const block = previewClient.getBlock('hero-1');

// React to block selection / deselection in the preview
previewClient.on('block.select', ({ blockId, block, blockType, element }) => {
  console.log('Selected:', blockId, blockType, element);
});

previewClient.on('block.deselect', ({ blockId, block, blockType, element }) => {
  console.log('Deselected:', blockId);
});
```

The built-in `Inspector` automatically re-measures and syncs the selected block's overlay rectangle on:
- Element resizes (`ResizeObserver`)
- DOM mutations (`MutationObserver`)
- Viewport resizes (coalesced with `requestAnimationFrame`)
- CSS transitions on the selected block or any ancestor (`transitionend` / `transitioncancel`)

### Position Metadata (`changes.positions`)

`UpdatesEvent.changes.positions` maps added, moved, or toggled block IDs to a `BlockPosition` object:

```typescript
interface BlockPosition {
  parentId?: string;
  regionId?: string;
  afterId?: string;
  beforeId?: string;
}
```

Preview renderers can use `positions` to place newly rendered or moved DOM nodes accurately relative to their siblings without having to walk the entire `regions` / `blocks` graph.

### HTML Preview Client (`RawHtmlRenderer`)

`@pagekitjs/preview-client-html` listens for `pagekit.editor.updates` and `updates.effects` to apply DOM updates incrementally using `morphdom`:

```typescript
import { PreviewClient } from '@pagekitjs/preview-client';
import RawHtmlRenderer from '@pagekitjs/preview-client-html';

const previewClient = new PreviewClient();

RawHtmlRenderer.init(previewClient, {
  morphdom: {
    onBeforeElUpdated(fromEl, toEl) {
      // Customize morphing (e.g., preserve third-party widget state)
      return true;
    },
  },
});
```

For accurate insertion into empty regions or container blocks, include comment markers in your server-rendered HTML:

```html
<!-- BEGIN region: main -->
  <section data-block="section-1">
    <!-- BEGIN children: section-1 -->
      <div data-block="text-1">Hello world</div>
    <!-- END children: section-1 -->
  </section>
<!-- END region: main -->
```

When `updates.effects` includes `<script>` tags, `RawHtmlRenderer` clones them into executable `<script>` elements before appending/replacing them in `<head>` so inline and external scripts execute reliably.

---

## Common Properties Plugin Fields

`@pagekitjs/plugin-common-properties` registers a complete suite of dark-mode visual inspector fields:

| Type | Variants / Options | Value Shape |
| --- | --- | --- |
| `text` | `placeholder` | `string` |
| `textarea` | `variant: 'richtext'` (default mini rich-text toolbar: bold, italic, underline, strike, lists, inline link, clear) or `'plain'`, `rows` | `string` (HTML or plain text) |
| `number` | `min`, `max`, `step`, `unit` | `number` |
| `range` | `min`, `max`, `step`, `unit` | `number` |
| `boolean` | `variant: 'switch'` (default) or `'checkbox'` | `boolean` |
| `select` | `variant: 'select'` (default dropdown) or `'segment'`, `options` | `any` |
| `radio` | `options` | `any` |
| `color` | Unified swatch + hex chip with floating RGBA picker & recent swatches | `string` (hex/hexa) |
| `spacing` | Visual CSS box-model (beveled Margin + inner Padding), `px`/`rem`/`%` unit cycle, side-link toggle, arrow-key stepping (`Shift` ±10), reset | `{ margin: { top, right, bottom, left }, padding: { top, right, bottom, left }, unit }` |
| `flex` | `variant: 'container'` (default: direction, wrap, justify, align, gap) or `'child'` (shrink, grow, stretch, auto + grow/shrink) | `FlexContainerValue` or `FlexChildValue` |
| `align` | `variant: 'text'` (default: left, center, right, justify) or `'box'` (6-icon horizontal + vertical alignment) | `'left' \| 'center' \| 'right' \| 'justify'` or `{ horizontal, vertical }` |
| `layout` | Display mode (`block`, `flex`, `grid`, `none`), 6-icon alignment bar, contextual Flex (`row`/`column` + `gap`) or Grid (`columns` + `gap`) | `{ display, direction, horizontal, vertical, columns, gap }` |

### Example Schema Using Visual Inspector Fields

```typescript
import type { BlockSchema } from '@pagekitjs/types';

const heroSchema: BlockSchema = {
  type: 'hero',
  properties: [
    { id: 'title', type: 'text', label: 'Headline', default: 'Hero heading' },
    { id: 'body', type: 'textarea', label: 'Description', rows: 4, placeholder: 'Write formatted copy...' },
    { id: 'flexChild', type: 'flex', label: 'Flex child align', variant: 'child' },
    { id: 'layout', type: 'layout', label: 'Layout' },
    {
      id: 'spacing',
      type: 'spacing',
      label: 'Spacing',
      default: {
        margin: { top: 20, right: 20, bottom: 20, left: 20 },
        padding: { top: 0, right: 0, bottom: 0, left: 0 },
        unit: 'px',
      },
    },
    { id: 'color', type: 'color', label: 'Accent Color', default: '#2970FF' },
    { id: 'align', type: 'align', label: 'Text Alignment', variant: 'text', default: 'left' },
  ],
  accepts: [],
};
```

---

## See Also

- [Getting Started](./GETTING_STARTED.md) — Installation, basic setup, and default keyboard shortcuts.
- [Properties & Fields](./PROPERTIES.md) — Built-in field types, grouping, `visibleIf`, and custom fields.
- [Core API & Theming](./CORE_API.md) — `PagekitEditor`, `UIManager`, shared UI primitives, and `--editor-ui-*` CSS variables.
- [Framework & Backend Integration](./INTEGRATION.md) — Integrating Pagekit with React, Vue, Node, or custom SSR backends.
- [Laravel & SSR Integration Guide](./LARAVEL_INTEGRATION.md) — End-to-end guide for integrating Pagekit with Laravel, Blade, Livewire, and Alpine.js.
- [Real-Time Preview Editing](./REAL_TIME_EDITING.md) — Direct inline editing and context menus.
- [Debugging & Troubleshooting](./DEBUGGING.md) — Common issues and DevTools inspection snippets.
