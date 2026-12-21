# Laravel & SSR Integration Guide

This guide walks through a production-grade pattern for integrating Pagekit Editor into a server-rendered backend such as **Laravel** (with **Blade**, **Livewire**, and **Alpine.js**).

## Architecture Overview

In an SSR integration, Pagekit runs across two browser contexts that communicate over `window.postMessage`:

```
┌────────────────────────────────────────────────────────────────────────┐
│  Admin / Editor Page (e.g. /admin/theme-editor)                        │
│                                                                        │
│  createComposeEditor()                                                 │
│   ├── @pagekitjs/plugin-common-properties                              │
│   └── Host Plugin                                                      │
│        ├── UI Config (header actions, panels, modals, custom fields)   │
│        ├── Page Data Handler  ◀── pagekit.preview.page-data          │
│        ├── Update Persistence ──▶ POST /api/editor/updates (Laravel)   │
│        │                      ◀── Rendered HTML response               │
│        │                      ──▶ updates.effects (HTML/CSS/JS diff)   │
│        └── URL State Sync (?template=..., ?block=...)                  │
└────────────────────────────────────┬───────────────────────────────────┘
                                     │ postMessage
┌────────────────────────────────────▼───────────────────────────────────┐
│  Preview Iframe (Live Laravel storefront/page with ?_designMode=...)   │
│                                                                        │
│  injected.ts                                                           │
│   ├── <script id="page-data" type="application/json"> (from Blade)     │
│   ├── PreviewClient (@pagekitjs/preview-client)                        │
│   ├── RawHtmlRenderer (@pagekitjs/preview-client-html) + morphdom      │
│   │    ├── Livewire snapshot merging (wire:id)                         │
│   │    └── Alpine.js morphing (_x_dataStack)                           │
│   ├── Instant Live-Update handler (data-live-update-*)                 │
│   └── Theme Event Bridge (window.Compose -> compose:block:*)           │
└────────────────────────────────────────────────────────────────────────┘
```

---

## 1. Bootstrapping the Editor from Blade

Pass schemas, templates, translations, and initial state from Laravel into the editor shell view via a global `window.editorConfig` object:

```blade
{{-- resources/views/editor.blade.php --}}
<!DOCTYPE html>
<html lang="{{ app()->getLocale() }}">
<head>
  <meta charset="utf-8">
  <meta name="csrf-token" content="{{ csrf_token() }}">
  <title>Page Editor</title>
  <script>
    window.editorConfig = @json($editorConfig);
  </script>
  @vite(['resources/assets/compose/index.ts'])
</head>
<body>
  <div id="composeEditor"></div>
</body>
</html>
```

Then initialize the editor in your entry point (`resources/assets/compose/index.ts`):

```typescript
import { createComposeEditor } from '@pagekitjs/editor';
import CommonPropertiesPlugin from '@pagekitjs/plugin-common-properties';
import type { Block, BlockSchema } from '@pagekitjs/types';
import HostPlugin from './pagekit/plugin';
import { createState } from './state';

const { blockSchemas } = window.editorConfig;

const state = createState({
  theme: window.editorConfig.theme,
  templates: window.editorConfig.templates || [],
  haveEdits: window.editorConfig.haveEdits,
});

const editor = createComposeEditor({
  el: '#composeEditor',
  blockSchemas,
  devices: {
    presets: [
      { id: 'mobile', label: 'Mobile', width: 376, icon: 'mobile' },
      { id: 'tablet', label: 'Tablet', width: 767, icon: 'tablet' },
      { id: 'desktop', label: 'Desktop', width: 1280, icon: 'desktop' },
    ],
  },
  i18n: window.editorConfig.messages?.pagekit,
  plugins: [CommonPropertiesPlugin, HostPlugin(window.editorConfig)],
  blockLabelFunction(block: Block, schema?: BlockSchema) {
    const textProp = schema?.properties.find((s) => s.type === 'text');
    const raw = textProp ? block.properties[textProp.id] : null;
    if (!raw || typeof raw !== 'string') return '';
    const doc = new DOMParser().parseFromString(raw, 'text/html');
    return doc.body.textContent?.trim() || '';
  },
  blockFilterFunction(schema, context) {
    // Allow only section blocks at the root of a region
    if (!context.parentId) {
      return Boolean(schema.meta?.isSection);
    }
    return !schema.meta?.isSection;
  },
});

// Optionally expose globally for theme/plugin extensions
window.pagekitEditor = editor;
```

---

## 2. Structuring the Host Plugin

Keep your integration modular by splitting your plugin into focused modules:

```typescript
// resources/assets/compose/pagekit/plugin.ts
import type { ComposeEditorPlugin } from '@pagekitjs/editor';
import { useState } from '../state';
import { configureUI } from './config/ui';
import { setupPageDataHandler } from './handlers/pageData';
import { setupUpdatePersistence } from './features/updatePersistence';
import { setupUrlState } from './features/urlState';

export const PAGEKIT_EDITOR = Symbol('PAGEKIT_EDITOR');

export default function createHostPlugin(editorConfig: ThemeEditorConfig): ComposeEditorPlugin {
  return ({ vueApp, editor }) => {
    vueApp.provide(PAGEKIT_EDITOR, editor);

    const { state } = useState();

    configureUI(editor.ui, editorConfig);
    setupPageDataHandler(editor, state);
    setupUpdatePersistence(editor, state);
    setupUrlState(editor, state, editorConfig);
  };
}
```

Custom Vue components inside your panels or property fields can then access the editor via a tiny composable:

```typescript
// resources/assets/compose/composables/useComposeEditor.ts
import { inject } from 'vue';
import type { PluginContext } from '@pagekitjs/editor';
import { PAGEKIT_EDITOR } from '../pagekit/plugin';

export function useComposeEditor() {
  return inject<PluginContext['editor']>(PAGEKIT_EDITOR)!;
}
```

---

## 3. Page Data Handshake (Preview → Editor)

When your Laravel preview route renders in design mode (e.g., `?_designMode=my-theme`), embed the current page's block graph and metadata inside a `<script id="page-data" type="application/json">` tag and load your preview bundle:

```blade
{{-- resources/views/layouts/storefront.blade.php --}}
@if (request()->has('_designMode'))
  <script id="page-data" type="application/json">
    @json([
      'content' => $pageContent, // { blocks: {...}, regions: [...] }
      'template' => ['name' => $templateName, 'url' => url()->current()],
      'settings' => $themeSettings,
    ])
  </script>
  @vite(['resources/assets/compose/injected.ts'])
@endif
```

`PreviewClient` automatically parses `#page-data` on `window.load`, seeds its local block cache, and sends `pagekit.preview.page-data` to the parent editor. Handle it in the host plugin:

```typescript
// resources/assets/compose/pagekit/handlers/pageData.ts
import type { ComposeEditor } from '@pagekitjs/editor';

export function setupPageDataHandler(editor: ComposeEditor, state: State) {
  editor.preview.onReady(() => {
    editor.preview.onMessage('pagekit.preview.page-data', ({ pageData }: any) => {
      // Hydrate the engine (clears history when navigating to a new page)
      editor.engine.setPage(pageData.content);

      state.pageData = {
        url: pageData.template.url,
        template: pageData.template.name,
        settings: pageData.settings,
      };

      // Restore selected block from URL query param if present
      const blockId = new URLSearchParams(window.location.search).get('block');
      if (blockId && editor.engine.getBlockById(blockId)) {
        editor.ui.setSelectedBlock(blockId);
      }
    });
  });
}
```

---

## 4. Persistence & Server-Rendered HTML Effects Pipeline

When the user edits blocks, `ComposeEditor` emits `updates` (`UpdatesEvent`). In an SSR integration:

1. Queue and debounce incoming `UpdatesEvent` payloads, merging them with `mergeUpdates()`.
2. POST the merged update to Laravel, which persists the draft state and re-renders the affected page HTML.
3. Determine which block IDs need their rendered HTML swapped (`determineBlocksToProcess`):
   - Skip children whose parent is already being updated.
   - If a modified block is inside a `repeated` ancestor, target the parent of the repeated block so all loop instances re-render cleanly.
   - If a modified block has `ghost: true`, target its parent block.
4. Parse the returned HTML with `DOMParser` to extract `[data-block="<id>"]` outerHTML along with `<link rel="stylesheet">`, `<style>`, and `<script>` tags (`computeEffects`).
5. Send `updates.effects` to the preview iframe so `RawHtmlRenderer` morphs only the changed blocks.

```typescript
// resources/assets/compose/pagekit/features/updatePersistence.ts
import type { ComposeEditor } from '@pagekitjs/editor';
import type { EngineEvents } from '@pagekitjs/core';
import type { UpdatesEvent } from '@pagekitjs/types';

export function mergeUpdates(updates: UpdatesEvent[]): UpdatesEvent {
  const merged: UpdatesEvent = {
    changes: { added: [], updated: [], removed: [], moved: {} },
    blocks: {},
    regions: [],
  };

  for (const update of updates) {
    merged.changes.added.push(...update.changes.added);
    merged.changes.updated.push(...update.changes.updated);
    merged.changes.removed.push(...update.changes.removed);
    Object.assign(merged.changes.moved, update.changes.moved || {});
    Object.assign(merged.blocks, update.blocks);
    if (update.regions?.length) {
      merged.regions = update.regions;
    }
  }

  merged.changes.removed = [...new Set(merged.changes.removed)];
  merged.changes.added = [...new Set(merged.changes.added)].filter((id) => !merged.changes.removed.includes(id));
  merged.changes.updated = [...new Set(merged.changes.updated)].filter((id) => !merged.changes.removed.includes(id));

  return merged;
}

export function determineBlocksToProcess(blockIds: string[], allBlocks: Record<string, any>): string[] {
  const targets: string[] = [];

  for (const blockId of blockIds) {
    const block = allBlocks[blockId];
    if (!block) continue;

    // Parent is already being re-rendered
    if (block.parentId && blockIds.includes(block.parentId)) continue;

    // Walk up to check for a repeated ancestor
    let currentId = blockId;
    let repeatedAncestor: string | null = null;
    while (allBlocks[currentId]?.parentId) {
      const parentId = allBlocks[currentId].parentId;
      if (allBlocks[parentId]?.repeated === true) {
        repeatedAncestor = parentId;
        break;
      }
      currentId = parentId;
    }

    if (repeatedAncestor && allBlocks[repeatedAncestor]?.parentId) {
      targets.push(allBlocks[repeatedAncestor].parentId);
      continue;
    }

    // Ghost blocks have no DOM element; re-render their parent
    if (block.ghost === true && block.parentId) {
      targets.push(block.parentId);
      continue;
    }

    targets.push(blockId);
  }

  return Array.from(new Set(targets));
}

export function computeEffects(html: string, blocksToUpdate: string[]) {
  const doc = new DOMParser().parseFromString(html, 'text/html');
  const effects: { html: Record<string, string>; css: string[]; js: string[] } = {
    html: {},
    css: [],
    js: [],
  };

  doc.head.querySelectorAll('link[rel="stylesheet"]').forEach((link) => effects.css.push(link.outerHTML));
  doc.querySelectorAll('style').forEach((style) => effects.css.push(style.outerHTML));
  doc.querySelectorAll('script').forEach((script) => effects.js.push(script.outerHTML));

  for (const blockId of blocksToUpdate) {
    const el = doc.querySelector(`[data-block="${blockId}"]`);
    if (el) {
      effects.html[blockId] = el.outerHTML;
    }
  }

  return effects;
}

export function setupUpdatePersistence(editor: ComposeEditor, state: State) {
  let pendingUpdates: UpdatesEvent[] = [];
  let failedUpdates: UpdatesEvent[] = [];
  let isPersisting = false;
  let timer: ReturnType<typeof setTimeout> | null = null;

  const flush = async () => {
    if (pendingUpdates.length === 0 || isPersisting) return;

    const batch = [...failedUpdates, ...pendingUpdates];
    failedUpdates = [];
    pendingUpdates = [];
    isPersisting = true;

    const merged = mergeUpdates(batch);

    try {
      const response = await fetch('/api/editor/updates', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'X-CSRF-TOKEN': document.querySelector('meta[name="csrf-token"]')?.getAttribute('content') || '',
        },
        body: JSON.stringify(merged),
      });

      if (!response.ok) throw new Error(`HTTP ${response.status}`);

      const htmlResponse = await response.text();
      const allBlocks = editor.engine.getPage().blocks;
      const modifiedIds = [...merged.changes.added, ...merged.changes.updated];
      const blocksToUpdate = determineBlocksToProcess(modifiedIds, allBlocks);
      const effects = computeEffects(htmlResponse, blocksToUpdate);

      editor.preview.sendMessage('updates.effects' as any, {
        effects,
        ...merged,
      });
    } catch (error: any) {
      if (error?.name !== 'AbortError') {
        failedUpdates = batch;
        editor.ui.toast({ type: 'error', title: 'Failed to save changes' });
      }
    } finally {
      isPersisting = false;
      if (pendingUpdates.length > 0) scheduleFlush();
    }
  };

  const scheduleFlush = () => {
    if (timer) clearTimeout(timer);
    timer = setTimeout(flush, 300);
  };

  // Forward immediate property changes for zero-latency live DOM updates
  editor.engine.on('block:property:set', ({ blockId, key, value, oldValue }: EngineEvents['block:property:set']) => {
    const block = editor.engine.getBlockById(blockId);
    editor.preview.sendMessage('block.property.updated' as any, { block, key, value, oldValue });
  });

  editor.events.on('updates', (updates: UpdatesEvent) => {
    const hasAny =
      updates.changes.added.length > 0 ||
      updates.changes.updated.length > 0 ||
      updates.changes.removed.length > 0 ||
      Object.keys(updates.changes.moved || {}).length > 0;

    if (!hasAny) return;

    // Ensure parent of any ghost block is included in the payload
    [...updates.changes.added, ...updates.changes.updated].forEach((id) => {
      const block = updates.blocks[id];
      if (block?.ghost && block.parentId && !updates.blocks[block.parentId]) {
        updates.blocks[block.parentId] = editor.engine.getBlockById(block.parentId)!;
      }
    });

    pendingUpdates.push(updates);
    state.haveEdits = true;
    scheduleFlush();
  });
}
```

---

## 5. Preview Iframe Integration (`injected.ts`)

Inside the preview iframe, combine `PreviewClient`, `RawHtmlRenderer`, and a custom `morphdom` handler that cooperates with **Livewire**, **Alpine.js**, and **instant live-update attributes**.

### Livewire & Alpine.js Morphing

```typescript
// resources/assets/compose/injected.ts
import { PreviewClient } from '@pagekitjs/preview-client';
import RawHtmlRenderer from '@pagekitjs/preview-client-html';
import type { Block } from '@pagekitjs/types';
import morphdom from 'morphdom';

const previewClient = new PreviewClient();
const recentlyLiveUpdated = new Set<string>();
const liveUpdatedProperties = new Map<string, string>();

function hasRecentLiveUpdate(el: HTMLElement): boolean {
  return Array.from(el.attributes).some((attr) => recentlyLiveUpdated.has(attr.name));
}

function createMorphdomHandler() {
  return function onBeforeElUpdated(fromEl: Element, toEl: Element): boolean {
    // Do not clobber elements that just received an instant live update
    if (fromEl instanceof HTMLElement && hasRecentLiveUpdate(fromEl)) {
      return false;
    }

    // Preserve Livewire component instances by merging snapshots
    if (fromEl instanceof HTMLElement && fromEl.hasAttribute('wire:id') && toEl.hasAttribute('wire:id')) {
      const livewireComponent = (fromEl as any).__livewire;
      if (!livewireComponent) return true;

      const newSnapshot = toEl.getAttribute('wire:snapshot');
      const effects = JSON.parse(toEl.getAttribute('wire:effects') as string);
      effects.html = toEl.outerHTML;

      livewireComponent.mergeNewSnapshot(newSnapshot, effects);
      livewireComponent.processEffects(effects);
      return false;
    }

    // Delegate Alpine.js roots to Alpine.morph so reactive state survives
    if ((fromEl as any)._x_dataStack && typeof (window as any).Alpine?.morph === 'function') {
      (window as any).Alpine.morph(fromEl, toEl, {
        updating(oldEl: Element, newEl: Element, childrenOnly: () => void) {
          if (oldEl instanceof HTMLElement && newEl instanceof HTMLElement) {
            if (hasRecentLiveUpdate(oldEl)) return false;
            if (oldEl.hasAttribute('wire:id')) return childrenOnly();
          }
        },
      });
      return false;
    }

    return true;
  };
}

RawHtmlRenderer.init(previewClient, {
  morphdom: {
    onBeforeElUpdated: createMorphdomHandler(),
  },
});
```

### Full Page / Theme Settings Refresh

When global theme settings (CSS variables, fonts, color schemes) change, send a `page.refresh` message with the full HTML document and morph `<head>` and `<body>` separately:

```typescript
previewClient.on('page.refresh', (data: { html: string }) => {
  const newDoc = new DOMParser().parseFromString(data.html, 'text/html');

  morphdom(document.head, newDoc.head, { childrenOnly: true });
  morphdom(document.body, newDoc.body, {
    childrenOnly: true,
    onBeforeElUpdated: createMorphdomHandler(),
  });
});
```

### Zero-Latency Property Live Updates (`data-live-update-*`)

For instant visual feedback before the server round-trip completes, annotate Blade templates with `data-live-update-{{ $block->id }}.{{ $prop }}`:

```blade
<h1 data-live-update-{{ $block->id }}.title="text">{{ $block->properties['title'] }}</h1>
<a data-live-update-{{ $block->id }}.url="attr:href" href="{{ $block->properties['url'] }}">
  <span data-live-update-{{ $block->id }}.cta="text">{{ $block->properties['cta'] }}</span>
</a>
<div data-live-update-{{ $block->id }}.bg="style:background-color">...</div>
```

Then handle `block.property.updated` in `injected.ts`:

```typescript
previewClient.on('block.property.updated', ({ block, key, value }: { block: Block; key: string; value: any }) => {
  const previousKey = liveUpdatedProperties.get(block.id);
  if (previousKey && previousKey !== key) {
    recentlyLiveUpdated.delete(`data-live-update-${block.id}.${previousKey}`);
    liveUpdatedProperties.delete(block.id);
  }

  const attrName = `data-live-update-${block.id}.${key}`;
  const elements = document.querySelectorAll(`[${CSS.escape(attrName)}]`);
  if (!elements.length) return;

  liveUpdatedProperties.set(block.id, key);
  recentlyLiveUpdated.add(attrName);

  for (const el of elements) {
    const spec = el.getAttribute(attrName) ?? 'text';
    const [updateType, updateKey] = spec.split(/:(.+)/);

    switch (updateType) {
      case 'text':
        el.textContent = value;
        break;
      case 'html':
        el.innerHTML = value;
        break;
      case 'outerHTML':
        el.outerHTML = value;
        break;
      case 'attr':
        value ? el.setAttribute(updateKey, value) : el.removeAttribute(updateKey);
        break;
      case 'style':
        value
          ? (el as HTMLElement).style.setProperty(updateKey, value)
          : (el as HTMLElement).style.removeProperty(updateKey);
        break;
      case 'toggleClass':
        el.classList.toggle(updateKey);
        break;
    }
  }
});
```

### Theme Lifecycle Event Bridge

Themes often need to re-initialize carousels, sliders, or animations when a block is inserted, updated, moved, or removed. Bridge `PreviewClient` events to `CustomEvent`s on `document`:

```typescript
const emitThemeEvent = (name: string, detail: any) => {
  document.dispatchEvent(new CustomEvent(name, { detail }));
};

previewClient.on('block.insert.after', (data) => {
  emitThemeEvent('compose:block:load', data);
  if (data.block && !data.block.parentId) {
    emitThemeEvent('compose:section:load', { ...data, sectionId: data.blockId, section: data.block });
  }
});

previewClient.on('block.update.after', (data) => {
  emitThemeEvent('compose:block:load', data);
  if (data.block && !data.block.parentId) {
    emitThemeEvent('compose:section:load', { ...data, sectionId: data.blockId, section: data.block });
  }
});

previewClient.on('block.remove.after', (data) => {
  emitThemeEvent('compose:block:unload', data);
  if (data.block && !data.block.parentId) {
    emitThemeEvent('compose:section:unload', { ...data, sectionId: data.blockId, section: data.block });
  }
});
```

---

## 6. URL State Synchronization

Keep the browser URL in sync with the active template and selected block so refreshing the editor restores the user's exact context:

```typescript
// resources/assets/compose/pagekit/features/urlState.ts
import type { ComposeEditor } from '@pagekitjs/editor';

export function setupUrlState(editor: ComposeEditor, state: State, editorConfig: ThemeEditorConfig) {
  editor.events.on('ui:block:select', ({ blockId }: { blockId: string }) => {
    const url = new URL(window.location.href);
    url.searchParams.set('block', blockId);
    window.history.replaceState({}, '', url);
  });

  editor.events.on('ui:block:clear-selection', () => {
    const url = new URL(window.location.href);
    url.searchParams.delete('block');
    window.history.replaceState({}, '', url);
  });

  const urlTemplate = new URLSearchParams(window.location.search).get('template');
  const template = urlTemplate && editorConfig.templates?.find((t) => t.template === urlTemplate);

  if (template) {
    const previewUrl = new URL(template.previewUrl);
    previewUrl.searchParams.set('_designMode', state.theme?.code || '');
    previewUrl.searchParams.set('locale', state.locale);
    editor.preview.loadUrl(previewUrl.href);
  } else {
    editor.preview.loadUrl(editorConfig.siteUrl);
  }
}
```

---

## See Also

- [Framework & Backend Integration](./INTEGRATION.md)
- [Core API & Theming](./CORE_API.md)
- [Debugging & Troubleshooting](./DEBUGGING.md)
