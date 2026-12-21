# Getting Started

This guide walks through installing Pagekit, setting up your first block editor with live preview and saving, and using the built-in keyboard shortcuts.

---

## Installation

Pagekit is split into modular packages under the `@pagekitjs` scope. For most applications you only need three packages:

```bash
bun add @pagekitjs/editor @pagekitjs/plugin-common-properties @pagekitjs/plugin-static-blocks-renderer
```

Or with npm / pnpm:

```bash
npm install @pagekitjs/editor @pagekitjs/plugin-common-properties @pagekitjs/plugin-static-blocks-renderer
```

> **Building a custom SSR preview (e.g. Laravel, Next.js, Nuxt)?** Replace `@pagekitjs/plugin-static-blocks-renderer` with `@pagekitjs/preview-client` (or `@pagekitjs/preview-client-html`) inside your preview page. See [Framework & Backend Integration](./INTEGRATION.md).

---

## Basic Setup

Create a mount container in your HTML (ensure it fills the viewport):

```html
<div id="app" style="height: 100vh; width: 100vw;"></div>
```

Then initialize the editor with `createPagekitEditor`:

```typescript
import { createPagekitEditor } from '@pagekitjs/editor';
import CommonPropertiesPlugin from '@pagekitjs/plugin-common-properties';
import StaticBlocksRenderer from '@pagekitjs/plugin-static-blocks-renderer';
import type { BlockSchema, Page } from '@pagekitjs/types';

const blockSchemas: BlockSchema[] = [
  {
    type: 'section',
    accepts: ['heading', 'text', 'button'],
    properties: [
      { id: 'padding', type: 'range', label: 'Padding', min: 0, max: 96, step: 4, unit: 'px', default: 32 },
      { id: 'backgroundColor', type: 'color', label: 'Background', default: '#ffffff' },
    ],
    meta: { name: 'Section', category: 'Layout' },
  },
  {
    type: 'heading',
    accepts: [],
    properties: [
      { id: 'text', type: 'text', label: 'Text', default: 'Hello World' },
      {
        id: 'align',
        type: 'select',
        variant: 'segment',
        label: 'Alignment',
        default: 'left',
        options: [
          { value: 'left', label: 'Left' },
          { value: 'center', label: 'Center' },
          { value: 'right', label: 'Right' },
        ],
      },
    ],
    meta: { name: 'Heading', category: 'Content' },
  },
  {
    type: 'text',
    accepts: [],
    properties: [
      { id: 'content', type: 'textarea', label: 'Content', default: 'Edit this paragraph.' },
      { id: 'visible', type: 'boolean', label: 'Show on mobile', default: true },
    ],
    meta: { name: 'Text', category: 'Content' },
  },
];

const initialPage: Page = {
  blocks: {
    'hero-section': {
      id: 'hero-section',
      type: 'section',
      properties: { padding: 48, backgroundColor: '#f8fafc' },
      children: ['hero-heading', 'hero-text'],
    },
    'hero-heading': {
      id: 'hero-heading',
      type: 'heading',
      properties: { text: 'Build pages visually', align: 'center' },
      children: [],
    },
    'hero-text': {
      id: 'hero-text',
      type: 'text',
      properties: { content: 'Click any block in the preview or layers tree to edit its properties.', visible: true },
      children: [],
    },
  },
  regions: [
    { id: 'main', name: 'Template', blocks: ['hero-section'] },
  ],
};

const editor = createPagekitEditor({
  el: '#app',
  blockSchemas,
  initialPage,
  theme: 'light', // 'light' (default) or 'dark'
  devices: {
    presets: [
      { id: 'mobile', label: 'Mobile', width: 375, icon: 'mobile' },
      { id: 'tablet', label: 'Tablet', width: 768, icon: 'tablet' },
      { id: 'desktop', label: 'Desktop', width: 1024, icon: 'desktop' },
    ],
  },
  onSave: async ({ page }) => {
    // Persist JSON to your backend
    await fetch('/api/pages/home', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(page),
    });
  },
  plugins: [
    CommonPropertiesPlugin,
    StaticBlocksRenderer({
      blockRenderers: {
        section: ({ props, children, editorAttributes }) =>
          `<section ${editorAttributes} style="padding:${props.padding}px;background:${props.backgroundColor}">${children}</section>`,
        heading: ({ props, editorAttributes }) =>
          `<h1 ${editorAttributes} style="text-align:${props.align}">${props.text}</h1>`,
        text: ({ props, editorAttributes }) =>
          `<p ${editorAttributes}>${props.content}</p>`,
      },
    }),
  ],
});
```

---

## Saving & Dirty State

When `onSave` is provided:

- A **Save** button automatically appears on the right side of the header.
- It stays disabled while there are no unsaved changes (`isDirty === false`).
- Any block edit marks the page dirty (`isDirty = true`) and enables the button.
- Clicking **Save** (or pressing `Ctrl+S` / `⌘S`) runs `onSave({ page, editor })`, shows a loading spinner, resets `isDirty` on success, and displays a toast notification.
- You can also trigger saving programmatically via `await editor.save()`, or add dropdown actions next to Save with `editor.ui.registerSaveMenuItem(...)`.

---

## Default Keyboard Shortcuts

All shortcuts work both inside the editor UI and while focus is inside the preview iframe:

| Action | Windows / Linux | macOS | Active inside text inputs? |
| ------ | --------------- | ----- | -------------------------- |
| Save | `Ctrl+S` | `⌘S` | Yes (prevents browser Save dialog) |
| Undo | `Ctrl+Z` | `⌘Z` | No (preserves native text undo) |
| Redo | `Ctrl+Shift+Z` or `Ctrl+Y` | `⌘⇧Z` | No |
| Activate / Deactivate Inspector | `I` | `I` | No |
| Toggle left sidebar panel | `Ctrl+B` | `⌘B` | No |
| Close properties panel / deselect | `Esc` | `Esc` | No |

You can register custom shortcuts or override defaults with `editor.ui.registerKeyboardShortcut(...)`. See [Core API & Theming](./CORE_API.md#keyboard-shortcuts).

---

## Running the Local Playground

If you cloned the monorepo:

```bash
bun install
bun run build
bun run --cwd playground dev
```

Open the URL printed by Vite (usually `http://localhost:5173`).

---

## Next Steps

- [Properties & Fields](./PROPERTIES.md) — Learn all 12 built-in field types, grouping, `visibleIf`, and responsive values.
- [Core API & Theming](./CORE_API.md) — Explore `UIManager`, shared UI primitives, and `--editor-ui-*` CSS variables.
- [Framework & Backend Integration](./INTEGRATION.md) — Connect Pagekit to your own backend or SSR framework.
