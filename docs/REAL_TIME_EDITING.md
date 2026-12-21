# Real-Time Preview Editing

Inline editing in PageKit is **native and schema-driven**. There is no separate `registerEditable` or `registerTextProperty` API.

## Markup Contract

Mark any editable element inside a block with `data-edit="<propertyId>"`:

```html
<div data-block="b1" data-block-type="text">
  <p data-edit="content">Hello <strong>world</strong></p>
</div>
```

Double-clicking any `[data-edit]` element inside a `[data-block]` starts editing in place.

## Schema Contract

Declare the property in the block schema:

```ts
{
  id: 'content',
  type: 'richtext', // edits as sanitized HTML with the floating toolbar
  inline: true,
  label: 'Content',
  placeholder: 'Write something...',
}
```

- Properties with `type: 'richtext'` edit as **sanitized HTML** (`b`, `strong`, `i`, `em`, `u`, `a[href]`, `br`, `p`, `ul`, `ol`, `li`).
- All other properties edit as **plaintext** (`contenteditable="plaintext-only"` where supported).
- `multiline: true` (or `type: 'textarea' | 'richtext'`) allows Enter to insert newlines; otherwise Enter commits.
- `placeholder` sets the placeholder text shown when an inline-editable element is empty.

## Element Locking During Typing

While a user edits a `[data-edit]` element, `DirectEditHandler` locks that DOM node. `@pagekitjs/preview-client-html` checks `previewClient.directEdit?.isElementLocked?.(fromEl)` inside morphdom's `onBeforeElUpdated` hook so live updates do not replace the element or break caret position.

Changes are debounced (~150 ms) while typing, and final commits/cancellations run inside a single `engine.batch(...)` call so Undo reverts cleanly.

## Floating Rich-Text Toolbar

For `richtext` fields, a minimal floating toolbar appears with:

- Bold (`B`)
- Italic (`I`)
- Underline (`U`)
- Link (`href` validated against `http:`, `https:`, `mailto:`, and relative URLs)
- Clear formatting
- Cancel

Toolbar buttons use `@mousedown.prevent` so clicking them never blurs the active editor element.

You can disable the toolbar through Editor options or the UI manager:

```ts
const editor = new ComposeEditor({
  showDirectEditToolbar: false,
});

// Or toggle at runtime:
editor.ui.setShowDirectEditToolbar(false);
```

## Events

The editor emits:

- `direct-edit:start` — `{ blockId, propertyId, initialValue, format }`
- `direct-edit:change` — `{ blockId, propertyId, value, format }`
- `direct-edit:end` — `{ blockId, propertyId, value, format, cancelled }`
- `direct-edit:cancel` — `{}`

## Preview Scrollbars

Thin 6px scrollbars are applied to `.Editor-UI-preview-wrapper` and injected into the preview iframe by `PreviewClient`. To disable automatic iframe scrollbar styling:

```ts
new PreviewClient({ thinScrollbars: false });
```

## Accessibility Checks Panel

The built-in Accessibility panel scans the preview DOM for missing `alt` attributes, heading level skips, empty links/buttons, and low text contrast. Clicking an issue jumps straight to that block.

It is **disabled by default** and can be toggled in options or at runtime:

```ts
const editor = new ComposeEditor({
  enableAccessibilityPanel: true,
});

// Or toggle at runtime:
editor.ui.setAccessibilityPanelEnabled(true);
```

## Related Documentation

- [Context Menu](./CONTEXT_MENU.md) — Ordering, hiding, icons, and custom providers.
- [Keyboard Shortcuts](./KEYBOARD_SHORTCUTS.md) — Built-in shortcuts, Layers controls, and cross-tab clipboard.
- [Properties](./PROPERTIES.md) — Schema fields and responsive override indicators.
