# Custom Framework & Backend Integration Guide

Pagekit is framework-agnostic: the editor manages a plain JSON `Page` tree (`blocks` + `regions`) and communicates with any preview page inside an `<iframe>` over `window.postMessage`.

For a deep-dive PHP/Laravel example, see the [Laravel & SSR Integration Guide](./LARAVEL_INTEGRATION.md).

---

## Architecture Overview

```mermaid
flowchart LR
  Host["Host App (React / Vue / Next / Nuxt / Blade)"] -->|createPagekitEditor| Editor["@pagekitjs/editor"]
  Editor <-->|postMessage via @pagekitjs/messenger| Iframe["Preview Iframe (@pagekitjs/preview-client)"]
  Editor -->|onSave / updates| API["Your Backend API"]
  API -->|HTML/CSS/JS effects or JSON| Editor
```

1. **Host page** mounts `@pagekitjs/editor` and loads your preview URL via `editor.preview.loadUrl('/preview/home?editor=1')` (or `loadFromHtml(html)`).
2. **Preview page** renders your real site components/templates with `data-block` and `data-block-type` attributes and initializes `@pagekitjs/preview-client` (or `@pagekitjs/preview-client-html`).
3. **Live updates**: When the user edits a block, Pagekit emits `updates` on `editor.events` and posts `pagekit.editor.updates` to the iframe.
   - **SPA / Client-rendered preview (React, Vue, Svelte)**: Subscribe to `client.on('pagekit.editor.updates', ...)` inside the iframe and update your framework state directly.
   - **SSR preview (Laravel, Rails, Django, Next/Nuxt SSR, Express)**: Send the `updates` payload to a server endpoint that returns rendered HTML fragments, then forward them to the iframe as `updates.effects` so `RawHtmlRenderer` morphs the DOM via `morphdom`.

---

## Step 1: Mark Up Blocks in Your Preview

Every rendered block root element in the preview must include `data-block="<blockId>"` (and `data-block-type="<blockType>"` for direct-edit/context-menu metadata):

```html
<!--BEGIN region: main-->
<section data-block="hero-section" data-block-type="section">
  <!--BEGIN children: hero-section-->
  <h1 data-block="hero-heading" data-block-type="heading">Welcome</h1>
  <p data-block="hero-text" data-block-type="text">Edit me live.</p>
  <!--END children: hero-section-->
</section>
<!--END region: main-->
```

> Region and children HTML comments (`<!--BEGIN region: ...-->` / `<!--BEGIN children: ...-->`) are only needed if you use `@pagekitjs/preview-client-html` (`RawHtmlRenderer`) for server-rendered HTML morphing. Client-rendered frameworks (React/Vue) don't need the comments.

---

## Step 2: Initialize the Preview Client Inside the Iframe

### Option A: Client-Rendered SPA (React / Next.js / Vue / Nuxt)

Install `@pagekitjs/preview-client` in your preview app and initialize it when running in editor mode:

```typescript
// preview-bridge.ts (runs inside the iframe)
import { PreviewClient } from '@pagekitjs/preview-client';
import type { Page } from '@pagekitjs/types';

export function initPreviewBridge(onPageUpdate: (page: Page) => void) {
  const client = new PreviewClient();

  client.on('pagekit.editor.updates', (updates) => {
    onPageUpdate({
      blocks: updates.blocks,
      regions: updates.regions,
    });
  });

  return client;
}
```

`PreviewClient` automatically wires up:
- **Inspector** (hover/click selection & live rect tracking)
- **ContextMenuHandler** (right-click block context menu synced with Inspector state)
- **DirectEditHandler** (double-click inline text editing)
- **KeyboardForwarder** (forwards `Ctrl/⌘+S`, `Ctrl/⌘+Z`, `I`, `Esc`, etc. to the parent editor)

#### React / Next.js Example

```tsx
'use client';
import { useEffect, useState } from 'react';
import { initPreviewBridge } from './preview-bridge';
import type { Page } from '@pagekitjs/types';

export function PreviewRenderer({ initialPage }: { initialPage: Page }) {
  const [page, setPage] = useState<Page>(initialPage);

  useEffect(() => {
    initPreviewBridge(setPage);
  }, []);

  return (
    <>
      {page.regions.map((region) => (
        <div key={region.id || region.name}>
          {region.blocks.map((id) => (
            <BlockNode key={id} blockId={id} blocks={page.blocks} />
          ))}
        </div>
      ))}
    </>
  );
}

function BlockNode({ blockId, blocks }: { blockId: string; blocks: Page['blocks'] }) {
  const block = blocks[blockId];
  if (!block || block.disabled) return null;

  const props = { 'data-block': block.id, 'data-block-type': block.type };
  // Render your React component for block.type and pass `props` onto its root element
  return <div {...props}>{block.properties.text}</div>;
}
```

### Option B: Server-Rendered HTML (Express / Rails / Django / Laravel / Astro)

Use `@pagekitjs/preview-client-html` inside the preview page (either via npm bundle or CDN script):

```html
<script type="module">
  import RawHtmlRenderer from '@pagekitjs/preview-client-html';
  RawHtmlRenderer.init();
</script>
```

Then in your host editor plugin, listen to `editor.events.on('updates', ...)` and send rendered HTML fragments back via `updates.effects`:

```typescript
const SsrPreviewPlugin: ComposeEditorPlugin = ({ editor }) => {
  editor.preview.loadUrl('/preview/home?editor=1');

  editor.events.on('updates', async (updates) => {
    const res = await fetch('/api/preview/render', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updates),
    });

    const effects = await res.json(); // { html: { [blockId]: '<div ...>' }, css?: [...], js?: [...] }
    editor.preview.sendMessage('updates.effects', { ...updates, effects });
  });
};
```

---

## Step 3: Persisting Changes (`onSave`)

Use `onSave` in `createPagekitEditor` to persist the JSON `Page` to your backend:

```typescript
const editor = createPagekitEditor({
  el: '#editor',
  blockSchemas,
  initialPage,
  onSave: async ({ page }) => {
    const res = await fetch('/api/pages/home', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ content: page }),
    });
    if (!res.ok) throw new Error('Save failed');
  },
  plugins: [CommonPropertiesPlugin, SsrPreviewPlugin],
});
```

If `onSave` throws, Pagekit keeps `isDirty = true`, emits `save:error`, and displays an error toast.

---

## Optional: Handshaking Initial Page Data From Preview

If your preview route already embeds the page JSON inside `<script id="page-data" type="application/json">`, `PreviewClient` automatically posts `pagekit.preview.page-data` on load so the editor can hydrate via `editor.replacePage(pageData)`.
