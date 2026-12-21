# Supporting Packages Reference

## `@pagekitjs/messenger`

Typed `window.postMessage` wrapper used for Editor ↔ Preview iframe communication.

```typescript
import {
  WindowMessenger,
  createIframeMessenger,
  createParentMessenger,
} from '@pagekitjs/messenger';

// In parent editor
const toPreview = createIframeMessenger<WindowMessages>(iframe, window.location.origin);

// In preview iframe
const toParent = createParentMessenger<WindowMessages>(window.location.origin);

const stop = toParent.listen('pagekit.editor.updates', (payload) => {
  console.log(payload);
});

toParent.send('pagekit.preview.ready', {});

// Clean up listener & handlers when tearing down
stop();
toParent.destroy();
```

### Reliability & Safety Behavior

- **`DataCloneError` fallback**: If `postMessage` throws `DataCloneError` (for example, when a caller passes a Vue reactive `Proxy`), `send()` automatically retries after `JSON.parse(JSON.stringify(payload))`.
- **`event.source` check**: Incoming messages whose `event.source` does not match `targetWindow` are ignored.
- **Malformed message guard**: Null, non-object, or typeless `event.data` payloads are safely ignored.
- **`destroy()`**: Removes the bound `message` event listener and clears registered handlers.

---

## `@pagekitjs/preview-client` Exported Utilities

In addition to `PreviewClient`, `Inspector`, `DirectEditHandler`, and `ContextMenuHandler`, `@pagekitjs/preview-client` exports:

| Export | Description |
| --- | --- |
| `sanitizeHtml(html)` | Allow-list DOM sanitizer keeping `b`, `strong`, `i`, `em`, `u`, `a[href]`, `br`, `p`, `ul`, `ol`, `li` and stripping scripts, inline styles, and event handlers. |
| `sanitizeUrl(url)` | Validates URLs against `http:`, `https:`, `mailto:`, and relative paths; returns `null` for unsafe schemes (e.g. `javascript:`). |
| `scanAccessibility(root?)` | Scans a DOM subtree for missing `alt` attributes, heading level skips, empty links/buttons, and low text contrast. |
| `contrastRatio(fg, bg)` | Computes WCAG contrast ratio for two `[r, g, b]` tuples. |
| `relativeLuminance(rgb)` | Computes relative luminance for an `[r, g, b]` tuple. |

### `DirectEditHandler` Locking

`previewClient.directEdit.isElementLocked(el)` returns `true` for the DOM node currently being edited inline, and `getLockedElement()` returns that `HTMLElement | null`. Custom renderers should skip morphing/replacing locked nodes to keep caret position intact.

---

## `@pagekitjs/plugin-static-blocks-renderer`

Renders blocks as static HTML inside the preview iframe using an embedded `@pagekitjs/preview-client-html` client.

```typescript
import StaticBlocksRenderer from '@pagekitjs/plugin-static-blocks-renderer';

StaticBlocksRenderer({
  styles: ['/assets/theme.css'],
  scripts: ['https://cdn.jsdelivr.net/npm/@tailwindcss/browser@4'],
  blockRenderers: {
    text: ({ props, editorAttributes }) =>
      `<div ${editorAttributes} data-edit="content">${props.content || ''}</div>`,
  },
});
```

- **Renderer lookup order**: `options.blockRenderers[block.type]` → `schema.meta.render` → fallback `"Unknown block type"` element.
- **Ghost blocks**: Blocks with `ghost: true` render as an empty string.
- **`BlockRenderer` arguments**: `{ id, props, block, editorAttributes, children }`.
