# Debugging & Troubleshooting

Quick solutions for common issues when developing with Pagekit or contributing to the monorepo.

---

## Preview Iframe & Inspector

### Blocks cannot be hovered or selected in the preview
- Verify every rendered block root element has `data-block="<blockId>"` (and ideally `data-block-type="<blockType>"`).
- Confirm `new PreviewClient()` (or `RawHtmlRenderer.init()`) is actually executing inside the iframe.
- Check the browser console for `postMessage` origin errors: the preview iframe must share the same origin (or be served as a `blob:` URL from the same origin).
- Ensure Inspector is active (the Inspector icon in the header right should be highlighted, or press `I`).

### Preview context menu does not appear on right-click
1. Confirm Inspector mode is **active** (`ContextMenuHandler` automatically disables itself when Inspector is deactivated so native browser right-click works).
2. Confirm your preview bundle uses the latest `@pagekitjs/preview-client` (which instantiates `ContextMenuHandler` inside `PreviewClient`).
3. If you are testing in the monorepo playground after editing `packages/preview-client`, rebuild the full preview chain and restart Vite with `--force`:
   ```bash
   bun run --cwd packages/preview-client build
   bun run --cwd packages/preview-client-html build
   bun run --cwd plugins/static-blocks-renderer build
   bun run --cwd packages/editor build
   bun run --cwd playground dev --force
   ```

### Closing the properties panel immediately re-opens it
Ensure `@pagekitjs/preview-client` is up to date: viewport resizes inside the iframe must emit `pagekit.preview.update-selected-block` (not `pagekit.preview.block-select`) and cancel pending resize frames on `pagekit.editor.deselect-block`.

---

## Keyboard Shortcuts

### Shortcuts don't fire when focus is inside the preview iframe
- Verify `PreviewClient` is initialized inside the iframe — it mounts `KeyboardForwarder`, which receives the active shortcut list via `pagekit.editor.shortcuts` and forwards matches via `pagekit.preview.keydown`.
- Shortcuts like `Undo` (`mod+z`), `Redo` (`mod+shift+z`), and `Inspector` (`i`) are intentionally ignored while typing inside `<input>`, `<textarea>`, `<select>`, or `contenteditable` elements. Only shortcuts with `allowInInput: true` (such as `mod+s`) fire inside inputs.

---

## Styling & Theming

### Custom CSS overrides aren't taking effect
- Pagekit scopes all styles under `.__pagekit` via `postcss-prefixwrap`. Target `.__pagekit` for `--editor-ui-*` token overrides:
  ```css
  .__pagekit {
    --editor-ui-color-primary: #2563eb;
  }
  ```
- Inspect the `.__pagekit` element in browser DevTools → Computed Styles to confirm your `--editor-ui-*` variable is overriding the default.
- Never teleport custom overlays (`<Teleport to="body">`) outside `.__pagekit`; otherwise scoped `Editor-UI-*` styles and theme variables will not reach them.

### Dark mode has mismatched colors in a custom plugin
Replace any hardcoded Tailwind/hex colors (`bg-white`, `text-gray-900`, `#262626`) in your plugin with semantic `Editor-UI-*` classes or `--editor-ui-*` CSS variables (`var(--editor-ui-color-surface)`, `var(--editor-ui-color-text)`, `var(--editor-ui-color-border)`).

---

## Inspecting Events & Messages in DevTools

### Log all editor engine mutations

```typescript
editor.engine.on('block:property:set', (e) => console.log('[property:set]', e));
editor.events.on('updates', (u) => console.log('[updates]', u.changes));
editor.events.on('context-menu:open', (e) => console.log('[context-menu:open]', e));
editor.events.on('save:start', () => console.log('[save:start]'));
editor.events.on('save:success', () => console.log('[save:success]'));
editor.events.on('save:error', (e) => console.error('[save:error]', e));
```

### Log all `postMessage` traffic between Editor and Preview

Run this snippet in the browser DevTools console on the parent page:

```javascript
window.addEventListener('message', (e) => {
  if (e.data?.type?.startsWith('pagekit.')) {
    console.log('[pagekit msg]', e.data.type, e.data.payload);
  }
});
```

---

## Monorepo & Build Issues

- **Stale changes in `playground`**: Vite pre-bundles workspace dependencies into `playground/node_modules/.vite`. After running `bun run build`, restart the playground with `bun run --cwd playground dev --force`.
- **TypeScript `erasableSyntaxOnly` error**: Avoid TypeScript constructor parameter properties (`constructor(private x: T)`); declare class fields explicitly instead.
- **Formatting check fails in CI**: Run `bun run format` from the repo root.
