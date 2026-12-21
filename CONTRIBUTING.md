# Contributing to Pagekit

Thanks for your interest in contributing to Pagekit (`@pagekitjs/*`) 💖 — you're awesome!

There are many ways you can contribute to open source, and we value all of them. Here are some guidelines to help you get set up and prepare your contribution.

## Prerequisites

- [Bun](https://bun.sh/) (v1.2+ recommended)
- Git

## Setup the Project

Follow these steps to get up and running with Pagekit development:

1. Fork the repository and clone your fork locally:

```sh
git clone https://github.com/<your_github_username>/editor.git
cd editor
```

2. Install all workspace dependencies and configure git hooks:

```sh
bun install
```

3. Build all packages and plugins so workspace imports resolve cleanly:

```sh
bun run build
```

4. Start the interactive playground to preview and test changes:

```sh
bun run --cwd playground dev
```

> If you encounter any issues during setup, please reach out by opening an issue.

## Development

Pagekit uses a Bun workspaces monorepo with the following structure:

### Directory Structure

| Workspace | Package | Description |
| --------- | ------- | ----------- |
| [packages/core](packages/core) | `@pagekitjs/core` | Framework-agnostic block editor engine |
| [packages/editor](packages/editor) | `@pagekitjs/editor` | Vue 3 editor UI, managers, composables, and shared UI primitives (`@pagekitjs/editor/ui`) |
| [packages/types](packages/types) | `@pagekitjs/types` | Shared TypeScript type definitions and iframe message contracts |
| [packages/event-bus](packages/event-bus) | `@pagekitjs/event-bus` | Generic typed event bus utility |
| [packages/messenger](packages/messenger) | `@pagekitjs/messenger` | Type-safe `window.postMessage` wrapper |
| [packages/preview-client](packages/preview-client) | `@pagekitjs/preview-client` | Browser client for preview iframe inspector, context menu, direct edit, and shortcut forwarding |
| [packages/preview-client-html](packages/preview-client-html) | `@pagekitjs/preview-client-html` | HTML preview client for static block rendering (also builds `html.cdn.js`) |
| [plugins/common-properties](plugins/common-properties) | `@pagekitjs/plugin-common-properties` | Built-in property field components (Text, Textarea, Number, Range, Select, Boolean, Color, Spacing, Flex, Align, Layout, Radio) |
| [plugins/static-blocks-renderer](plugins/static-blocks-renderer) | `@pagekitjs/plugin-static-blocks-renderer` | Static HTML block rendering plugin |
| [playground](playground) | — | Local Vite sandbox app for testing the editor and plugins |

### Tooling

- [Bun](https://bun.sh/) for package management, workspaces, and running scripts
- [Vite](https://vitejs.dev/) for development and library bundling
- [TypeScript](https://www.typescriptlang.org/) for type safety
- [Vue 3](https://vuejs.org/) for the editor UI
- [Ark UI (`@ark-ui/vue`)](https://ark-ui.com/) for accessible headless UI primitives
- [Tailwind CSS v4](https://tailwindcss.com/) with `postcss-prefixwrap` (`.__pagekit`) for isolated styling
- [Vitest](https://vitest.dev/) for unit and DOM testing
- [Prettier](https://prettier.io/) + [lint-staged](https://github.com/lint-staged/lint-staged) for code formatting
- [Husky](https://typicode.github.io/husky/) + [Commitlint](https://commitlint.js.org/) for git hooks and commit validation
- [Changesets](https://github.com/changesets/changesets) for versioning and changelog generation

### Commands

| Command | Description |
| ------- | ----------- |
| `bun install` | Installs all workspace dependencies and sets up Husky git hooks |
| `bun run build` | Builds all packages (`build:packages`) and then all plugins (`build:plugins`) |
| `bun run build:packages` | Builds core packages in `packages/*` |
| `bun run build:plugins` | Builds plugins in `plugins/*` |
| `bun run typecheck` | Runs TypeScript type checking across packages and plugins |
| `bun run test` | Runs Vitest test suites across all packages and plugins |
| `bun run format` | Formats files in `packages/` and `plugins/` with Prettier |
| `bun run format:check` | Checks Prettier formatting compliance |
| `bun run --cwd playground dev` | Starts the playground dev server (pass `--force` if Vite cached a stale workspace build) |
| `bun run --cwd packages/editor test` | Runs tests for a single workspace package |
| `bun run changeset` | Creates a changeset entry for versioning and release notes |
| `bun run release` | Publishes updated packages and tags releases |

> **Preview client build order**: `@pagekitjs/plugin-static-blocks-renderer` embeds the compiled bundle from `@pagekitjs/preview-client-html`. When editing `packages/preview-client`, rebuild in order (`preview-client` → `preview-client-html` → `static-blocks-renderer`) or run `bun run build`.

### UI & Theming Guidelines

When contributing UI components or property fields:

- **Class naming**: Place reusable component styles in `packages/editor/src/index.css` using the `Editor-UI-*` BEM prefix (e.g. `Editor-UI-button`, `Editor-UI-field__label`, `Editor-UI-dropdown__item`).
- **CSS variables**: Use `--editor-ui-*` design tokens (or their Tailwind `ui-*` utilities like `bg-ui-surface`, `text-ui-text`, `border-ui-border`) instead of hardcoded hex or dark/light palette colors so both the default light theme, opt-in dark theme (`data-editor-ui-theme="dark"`), and host overrides work seamlessly.
- **Shared primitives**: Reuse and extend components exported from `@pagekitjs/editor/ui` (`Button`, `ButtonGroup`, `Dropdown`, `FieldRow`, `Tooltip`, `PropertyField`).
- **Overlays**: Keep Ark UI popovers, menus, selects, and tooltips rendered inside `.__pagekit` so scoped styles and CSS variables apply.

## Found a Bug?

Please open an issue with a clear description and a minimal reproduction (for example, using the [playground](playground/), a GitHub repo, or StackBlitz).

## Have an API Proposal?

Please open a discussion or issue with context, use cases, and sample API code before starting large changes so we can align on the design.

## Submitting a Pull Request

### Commit Convention

Commits are validated with Commitlint using [Conventional Commits](https://www.conventionalcommits.org/):

`type(scope): description`

Supported types include:

- `feat`: new feature
- `fix`: bug fix (reference the issue when applicable)
- `refactor`: code change that neither fixes a bug nor adds a feature
- `docs`: documentation updates
- `build`: build system or dependency changes
- `test`: adding or updating tests
- `ci`: CI configuration changes
- `chore`: maintenance tasks

### Pull Request Steps

1. Fork the repository and create a branch from `main` using `type/scope` (e.g. `fix/context-menu-positioning` or `feat/dropdown-component`).
2. Make your changes and verify them locally:
   - `bun run test`
   - `bun run build`
   - `bun run format:check`
3. Run `bun run changeset` to add a changeset entry describing user-facing changes (or `bun run changeset add --empty` for internal/chore changes):

```typescript
// Example snippet in a changeset
const editor = createPagekitEditor({
  el: '#app',
  blockSchemas: [...],
  onSave: async ({ page }) => {
    // persist page
  },
});
```

4. Open a pull request against `main` with a clear summary of what changed and how it was tested.

### Testing

All bug fixes and new features should include Vitest unit or DOM tests where practical.

## Want to Build a Plugin?

Pagekit Editor is designed for extensibility through plugins. You can contribute or build your own plugins for:

- Custom property field types (`editor.ui.registerPropertyField`)
- Block renderers for different frameworks
- Custom sidebar or configuration panels (`editor.ui.registerSidebarPanel`, `editor.ui.registerConfigurationPanel`)
- Header actions, save menu items, keyboard shortcuts, and context menu providers

Explore `plugins/common-properties` and `plugins/static-blocks-renderer` (plus `playground/src/direct-edit-plugin.ts`) for reference implementations.

## License

By contributing code to this repository, you agree to license your contribution under the MIT license.
