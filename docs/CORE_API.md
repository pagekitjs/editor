# Core API & Theming

This reference covers the main `PagekitEditor` instance, core engine operations, `UIManager`, shared UI primitives, keyboard shortcuts, and CSS variable theming.

---

## Creating an Editor

```typescript
import { createPagekitEditor } from '@pagekitjs/editor';

const editor = createPagekitEditor({
  el: '#app',                      // Optional CSS selector or HTMLElement (or call editor.mount(el) later)
  blockSchemas: [...],             // BlockSchema[]
  initialPage: { blocks: {}, regions: [] },
  theme: 'light',                  // 'light' (default) | 'dark'
  showDirectEditToolbar: true,     // Show floating rich-text toolbar during inline HTML edits
  enableAccessibilityPanel: false, // Register the optional Accessibility Checks sidebar panel
  previewUpdateDelay: 150,         // Debounce ms for emitting engine updates to preview
  devices: { presets: [...] },
  i18n: { header: { save: 'Publish' } },
  plugins: [...],
  onSave: async ({ page, editor }) => {
    await savePageToBackend(page);
  },
  blockLabelFunction: (block, schema) => block.properties?.title || '',
  blockFilterFunction: (schema, context) => true,
});
```

> `createComposeEditor` and `ComposeEditor` are exported as aliases of `createPagekitEditor` and `PagekitEditor` for backward compatibility.

---

## `PagekitEditor` Methods & Properties

| Member | Description |
| ------ | ----------- |
| `editor.engine` | Underlying `@pagekitjs/core` `Engine` instance |
| `editor.ui` | `UIManager` for panels, header actions, modals, toasts, shortcuts, theme, and dirty state |
| `editor.preview` | `PreviewManager` for loading URLs/HTML and messaging the preview iframe |
| `editor.inspector` | `InspectorManager` for enabling/disabling inspection overlays |
| `editor.devices` | `DevicesManager` for device presets and custom viewport widths |
| `editor.directEdit` | `DirectEditManager` for inline double-click text editing |
| `editor.contextMenu` | `ContextMenuManager` for preview right-click context menus |
| `editor.events` | `@pagekitjs/event-bus` `EventBus` instance |
| `editor.plugins` | `PluginsManager` for registering plugins |
| `editor.mount(el)` | Mounts the editor UI into a selector or DOM element |
| `editor.save()` | Runs `onSave`, manages `isSaving`/`isDirty`, emits `save:start` / `save:success` / `save:error`, and shows a toast |
| `editor.getActiveBlock()` | Returns the currently selected `Block` or `undefined` |
| `editor.getBlockProperty(id, key)` | Reads a property value from a block |
| `editor.setBlockProperty(id, key, val)` | Updates a property value (undoable) |
| `editor.replacePage(newPage)` | Replaces the entire page (undoable) and resets `isDirty` |
| `editor.replaceRegion(regionId, structures)` | Replaces all blocks in a region (undoable) |
| `editor.batch(fn)` | Groups multiple mutations into a single undo/redo history entry |

---

## Core Engine (`@pagekitjs/core`)

`editor.engine` manages the immutable page graph and undo/redo history:

```typescript
// Read page & blocks
const page = editor.engine.getPage();
const block = editor.engine.getBlockById('hero-heading');
const schema = editor.engine.getBlockSchema('heading');

// Mutations (all undoable)
editor.engine.insertBlock('text', { regionId: 'main', index: 0 });
editor.engine.setBlockProperty('hero-heading', 'text', 'Updated Title');
editor.engine.moveBlock('hero-heading', { targetRegionId: 'main', targetIndex: 1 });
editor.engine.duplicateBlock('hero-heading');
editor.engine.toggleBlock('hero-heading');
editor.engine.removeBlock('hero-heading');

// History
if (editor.engine.canUndo()) editor.engine.undo();
if (editor.engine.canRedo()) editor.engine.redo();

// Atomic multi-step update
editor.batch(() => {
  editor.setBlockProperty('hero-heading', 'text', 'New Title');
  editor.setBlockProperty('hero-heading', 'color', '#005bd3');
});

// Events
const stop = editor.engine.on('block:property:set', ({ blockId, key, value }) => {
  console.log(blockId, key, value);
});
```

---

## `UIManager` (`editor.ui`)

### Header Actions & Save Dropdown

```typescript
// Register a button or custom Vue component / DOM render function in the header
editor.ui.registerHeaderAction({
  id: 'page-switcher',
  slot: 'center', // 'left' | 'center' | 'right'
  render: PageSwitcherDropdown,
  order: 0,
});

// Add optional dropdown actions next to the Save button (turns Save into a split button)
editor.ui.registerSaveMenuItem({
  id: 'save-as-draft',
  label: 'Save as draft',
  onClick: async ({ editor }) => {
    await saveDraft(editor.engine.getPage());
  },
});

// Update an existing header action (e.g. attach onClick to the built-in back-button) without replacing its component
editor.ui.updateHeaderAction('back-button', {
  onClick: (_event, { editor }) => {
    if (editor.ui.state.isDirty && !confirm('Discard unsaved changes?')) return;
    window.history.back();
  },
});
```

### Sidebar & Configuration Panels

Left-panel navigation icons live in the left side of the header (`PanelNav`). Clicking an active panel icon collapses the left panel.

```typescript
editor.ui.registerSidebarPanel({
  id: 'theme-settings',
  title: 'Theme Settings',
  icon: PaletteIcon, // Vue component or DOM render function
  render: ThemeSettingsPanel,
  order: 10,
});

editor.ui.registerConfigurationPanel({
  id: 'custom-css',
  title: 'Custom CSS',
  render: CustomCssPanel,
  order: 10,
});
```

### Modals & Toasts

```typescript
editor.ui.registerModal({
  id: 'export-json',
  title: 'Export Page JSON',
  size: 'lg', // 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | 'full'
  render: ExportModalComponent,
});
editor.ui.openModal('export-json');

editor.ui.toast({ title: 'Changes published', description: 'Live on your store.', type: 'success' });
```

### Keyboard Shortcuts

Use `mod+` for platform-aware shortcuts (`⌘` on macOS, `Ctrl` on Windows/Linux). Shortcuts registered here are automatically synced to the preview iframe via `KeyboardForwarder`.

```typescript
editor.ui.registerKeyboardShortcut({
  key: 'mod+shift+p',
  description: 'Open preview in new tab',
  allowInInput: false, // Set true to fire even while typing in inputs (like mod+s)
  handler: ({ editor }) => {
    window.open(editor.preview.state.previewUrl, '_blank');
  },
});
```

### Theme & Layout

```typescript
editor.ui.setTheme('dark');                 // 'light' | 'dark'
editor.ui.setAlignPropertiesPanel('right'); // 'right' | 'left'
editor.ui.setBlocksDisplayMode('panel');    // 'panel' | 'popover'
editor.ui.setShowDirectEditToolbar(false);  // Show/hide floating rich-text toolbar
editor.ui.setAccessibilityPanelEnabled(true); // Enable/disable Accessibility Checks sidebar panel
editor.ui.setToastSettings({
  colorScheme: 'dark',                      // 'light' | 'dark'
  position: 'top',                          // 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end'
});
editor.ui.toggleSidebar();
editor.ui.setSidebarCollapsed(true);
```

> Note: `UIManager` does not currently expose a `setActiveSidebarPanel()` helper; to switch programmatically, assign `editor.ui.state.activeSidebarPanel = 'panel-id'`.

### Devices Manager (`editor.devices`)

Default viewport presets are `fit` (`Auto`, width `0`), `desktop` (`1440`), `laptop` (`1024`), `tablet` (`768`), `mobile` (`375`), and `mobile-sm` (`320`).

```typescript
editor.devices.setDeviceMode('tablet');
editor.devices.addCustomDevice({ id: 'wide', label: 'Wide', width: 1600, icon: 'desktop' });
editor.devices.removeCustomDevice('wide');
const all = editor.devices.getAllDevices();
const active = editor.devices.getCurrentDeviceData();
```

---

## Shared UI Primitives (`@pagekitjs/editor/ui`)

Plugins and host applications can import Pagekit's design-system components directly:

```typescript
import { Button, ButtonGroup, Dropdown, FieldRow, Tooltip, PropertyField } from '@pagekitjs/editor/ui';
```

### `Dropdown` (Searchable Grouped List)

```vue
<script setup lang="ts">
import { ref } from 'vue';
import { Dropdown } from '@pagekitjs/editor/ui';
import type { DropdownGroup } from '@pagekitjs/editor';

const currentPage = ref('home');
const groups: DropdownGroup[] = [
  {
    id: 'store',
    items: [
      { value: 'home', label: 'Home page' },
      { value: 'products', label: 'Products', hasSubmenu: true },
      { value: 'collections', label: 'Collections', hasSubmenu: true },
    ],
  },
  {
    id: 'other',
    items: [
      { value: 'cart', label: 'Cart' },
      { value: 'search', label: 'Search' },
    ],
  },
];
</script>

<template>
  <Dropdown
    v-model="currentPage"
    :groups="groups"
    searchable
    search-placeholder="Search pages..."
    @select="(item) => console.log('Selected:', item.value)"
  />
</template>
```

### `Button` & `ButtonGroup`

```vue
<ButtonGroup variant="pill" label="History">
  <Button variant="plain" size="sm" square rounded="full" tooltip="Undo" shortcut="mod+z">
    <!-- icon -->
  </Button>
  <Button variant="plain" size="sm" square rounded="full" tooltip="Redo" shortcut="mod+shift+z">
    <!-- icon -->
  </Button>
</ButtonGroup>
```

---

## Theming & CSS Variable Overrides

All editor styles are scoped under `.__pagekit` (via `postcss-prefixwrap`), use semantic `Editor-UI-*` BEM classes, and read from `--editor-ui-*` CSS custom properties.

### Switching to Dark Mode

Pass `theme: 'dark'` to `createPagekitEditor`, call `editor.ui.setTheme('dark')`, or set `data-editor-ui-theme="dark"` on `.__pagekit`.

### Custom Brand Overrides

Override any `--editor-ui-*` token in your app's stylesheet:

```css
.__pagekit {
  --editor-ui-color-primary: #4f46e5;
  --editor-ui-color-primary-hover: #4338ca;
  --editor-ui-color-interactive: #4f46e5;
  --editor-ui-color-selected: #4f46e5;
  --editor-ui-color-inspector: #4f46e5;
  --editor-ui-color-focus: #4f46e5;
  --editor-ui-radius: 6px;
  --editor-ui-radius-lg: 10px;
  --editor-ui-panel-width: 320px;
}
```

### Key Design Tokens

| Category | Variables |
| -------- | --------- |
| Surfaces | `--editor-ui-color-bg`, `--editor-ui-color-surface`, `--editor-ui-color-surface-hover`, `--editor-ui-color-surface-active`, `--editor-ui-color-surface-muted` |
| Borders | `--editor-ui-color-border`, `--editor-ui-color-border-subtle`, `--editor-ui-color-border-strong`, `--editor-ui-color-border-input` |
| Text & Icons | `--editor-ui-color-text`, `--editor-ui-color-text-secondary`, `--editor-ui-color-text-muted`, `--editor-ui-color-icon` |
| Semantic | `--editor-ui-color-primary`, `--editor-ui-color-primary-text`, `--editor-ui-color-interactive`, `--editor-ui-color-selected`, `--editor-ui-color-inspector`, `--editor-ui-color-critical`, `--editor-ui-color-focus` |
| Controls | `--editor-ui-color-switch-track`, `--editor-ui-color-switch-thumb`, `--editor-ui-color-slider-dot`, `--editor-ui-color-spacing-margin`, `--editor-ui-color-spacing-padding` |
| Layout & Shape | `--editor-ui-header-height`, `--editor-ui-panel-width`, `--editor-ui-control-height`, `--editor-ui-icon-button-size`, `--editor-ui-radius`, `--editor-ui-radius-lg`, `--editor-ui-shadow-popover` |
