<div align="center">

# Pagekit Editor

**A modern, extensible, framework-agnostic block-based page editor for the web**

[![NPM Version](https://img.shields.io/npm/v/@pagekitjs/editor)](https://www.npmjs.com/package/@pagekitjs/editor)
[![License](https://img.shields.io/github/license/pagekit/editor)](https://github.com/pagekit/editor/blob/main/LICENSE)

</div>

## ✨ Features

- **Block-based visual editing** — Compose pages from nested, schema-driven blocks with drag-and-drop layers, presets, and regions.
- **Sleek, themeable UI** — Clean light default theme with an opt-in dark mode (`data-editor-ui-theme="dark"`) and full CSS variable overrides (`--editor-ui-*` / `Editor-UI-*`).
- **Real-time live preview** — Isolated iframe preview with hover/selection overlays, inline direct text editing, and right-click context menus.
- **Keyboard shortcuts & Save API** — Built-in `Save`, `Undo`, `Redo`, `Toggle Inspector`, `Toggle Sidebar`, and `Escape` shortcuts that work seamlessly even when focus is inside the preview iframe.
- **Responsive & conditional properties** — Breakpoint-aware values (`desktop`, `tablet`, `mobile`, custom widths) and declarative `visibleIf` rules.
- **Plugin & framework agnostic** — Extend with custom property fields, header actions, panels, modals, context menu providers, and any frontend or SSR backend (React/Next.js, Vue/Nuxt, Laravel/Blade, Astro, Node).

---

## 🚀 Quick Start

### Installation

```bash
bun add @pagekitjs/editor @pagekitjs/plugin-common-properties @pagekitjs/plugin-static-blocks-renderer
# or
npm install @pagekitjs/editor @pagekitjs/plugin-common-properties @pagekitjs/plugin-static-blocks-renderer
```

### Basic Usage

```typescript
import { createPagekitEditor } from '@pagekitjs/editor';
import CommonPropertiesPlugin from '@pagekitjs/plugin-common-properties';
import StaticBlocksRenderer from '@pagekitjs/plugin-static-blocks-renderer';

const editor = createPagekitEditor({
  el: '#app',
  onSave: async ({ page }) => {
    await fetch('/api/pages/home', {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(page),
    });
  },
  blockSchemas: [
    {
      type: 'heading',
      properties: [
        { id: 'text', type: 'text', label: 'Heading', default: 'Welcome to Pagekit' },
        {
          id: 'level',
          type: 'select',
          variant: 'segment',
          label: 'Level',
          default: 'h1',
          options: [
            { value: 'h1', label: 'H1' },
            { value: 'h2', label: 'H2' },
            { value: 'h3', label: 'H3' },
          ],
        },
        { id: 'color', type: 'color', label: 'Color', default: '#111827' },
      ],
      accepts: [],
      meta: { name: 'Heading', category: 'Content' },
    },
  ],
  initialPage: {
    blocks: {
      'hero-title': {
        id: 'hero-title',
        type: 'heading',
        properties: { text: 'Welcome to Pagekit', level: 'h1', color: '#111827' },
        children: [],
      },
    },
    regions: [{ id: 'main', name: 'Template', blocks: ['hero-title'] }],
  },
  plugins: [
    CommonPropertiesPlugin,
    StaticBlocksRenderer({
      blockRenderers: {
        heading: ({ props, editorAttributes }) =>
          `<${props.level || 'h1'} ${editorAttributes} style="color:${props.color}">${props.text}</${props.level || 'h1'}>`,
      },
    }),
  ],
});
```

---

## 📚 Documentation

| Guide | Description |
| ----- | ----------- |
| [Getting Started](docs/GETTING_STARTED.md) | Installation, first editor setup, keyboard shortcuts, and running the playground |
| [Properties & Fields](docs/PROPERTIES.md) | Built-in property field types, grouping, `visibleIf` rules, responsive fields, and custom fields |
| [Core API & Theming](docs/CORE_API.md) | `PagekitEditor`, `Engine`, `UIManager`, `@pagekitjs/editor/ui` primitives, and `--editor-ui-*` theming |
| [Framework & Backend Integration](docs/INTEGRATION.md) | Integrating Pagekit with React/Next.js, Vue/Nuxt, Node/Express, or custom SSR backends |
| [Laravel & SSR Integration](docs/LARAVEL_INTEGRATION.md) | End-to-end Laravel + Blade + Livewire/Alpine SSR integration guide |
| [Real-Time Preview Editing](docs/REAL_TIME_EDITING.md) | Inline direct text editing and preview right-click context menus |
| [Advanced Usage](docs/ADVANCED_USAGE.md) | Schema rules (`accepts`/`rejects`/`private`), atomic `batch`/`patchBlocks`, and HTML morphing |
| [Debugging & Troubleshooting](docs/DEBUGGING.md) | Common issues with iframes, shortcuts, context menus, styling scope, and monorepo builds |

---

## 📦 Packages

| Package | Description |
| ------- | ----------- |
| [`@pagekitjs/editor`](packages/editor) | Vue 3 editor UI, managers, composables, and shared UI primitives (`@pagekitjs/editor/ui`) |
| [`@pagekitjs/core`](packages/core) | Framework-agnostic block editor state engine and undo/redo history |
| [`@pagekitjs/types`](packages/types) | Shared TypeScript interfaces and iframe message protocol |
| [`@pagekitjs/preview-client`](packages/preview-client) | Iframe preview client (inspector, context menu, direct edit, shortcut forwarding) |
| [`@pagekitjs/preview-client-html`](packages/preview-client-html) | HTML morphing preview renderer (`RawHtmlRenderer` and CDN build) |
| [`@pagekitjs/messenger`](packages/messenger) | Typed `window.postMessage` wrapper |
| [`@pagekitjs/event-bus`](packages/event-bus) | Typed event bus |
| [`@pagekitjs/plugin-common-properties`](plugins/common-properties) | 12 built-in property field components |
| [`@pagekitjs/plugin-static-blocks-renderer`](plugins/static-blocks-renderer) | Client-side static HTML renderer plugin |

---

## 🤝 Contributing

Contributions are welcome! See [CONTRIBUTING.md](CONTRIBUTING.md) for Bun workspace setup, build commands, commit conventions, and UI guidelines.

## 📄 License

MIT
