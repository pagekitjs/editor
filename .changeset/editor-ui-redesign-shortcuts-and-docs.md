---
"@pagekitjs/editor": minor
---

Redesign Editor UI with CSS variable theming, keyboard shortcuts, Save API, and preview context menu integration:

- **Design System & Theming (`Editor-UI-*` / `--editor-ui-*`)**: Migrated core editor and common-properties styles into semantic `Editor-UI-*` classes backed by `--editor-ui-*` CSS custom properties, with a clean light default theme and an opt-in dark theme preset (`theme: 'dark'` / `data-editor-ui-theme="dark"`).
- **Shared UI Primitives (`@pagekitjs/editor/ui`)**: Added `ButtonGroup`, searchable grouped `Dropdown`, and `FieldRow`; enhanced `Button` and `Tooltip` with compact icon sizes and formatted `<kbd>` shortcut badges.
- **Keyboard Shortcuts & Iframe Forwarding**: Added normalized cross-platform shortcuts (`mod+s` Save, `mod+z` Undo, `mod+shift+z` / `ctrl+y` Redo, `i` Toggle Inspector, `mod+b` Toggle Sidebar, `Escape` Close Properties) with `KeyboardForwarder` in `@pagekitjs/preview-client` so shortcuts work even when focus is inside the preview iframe.
- **Core Save API**: Added `onSave` option, `editor.save()`, automatic `isDirty`/`isSaving` state tracking, `save:*` events, `registerSaveMenuItem`, and a split-capable header `SaveButton`.
- **Layout & Overlays**: Moved sidebar panel navigation to the left of the header (`PanelNav`, removing `Sidebar.vue`), made the right Properties panel closable (`✕` / `Esc`) while keeping Inspector active, added edge-aware rounded overlay corners for first/last sections, and flipped top-edge section badges inside the overlay so they are never clipped.
- **Preview Context Menu & Direct Edit**: Wired `ContextMenuHandler` and `DirectEditHandler` into `PreviewClient` (synced with Inspector state), persisted `PreviewManager.onMessage` listeners across iframe reloads, and clamped `ContextMenuOverlay` to viewport bounds.
- **Property Fields & Docs**: Redesigned `@pagekitjs/plugin-common-properties` fields (`Range`, `Number`, `Select`/`SegmentGroup`, `Boolean`, `Color`, `Spacing`, etc.) for horizontal label/control layouts and theme compatibility, updated `CONTRIBUTING.md` for Bun, and rewrote documentation (`README.md`, `GETTING_STARTED.md`, `PROPERTIES.md`, `CORE_API.md`, `INTEGRATION.md`, `DEBUGGING.md`).
