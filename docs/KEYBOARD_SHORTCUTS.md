# Keyboard Shortcuts, Layers & Clipboard

## Built-in Keyboard Shortcuts

| Shortcut | Action | Notes |
| --- | --- | --- |
| `Mod+S` | Save | Works inside inputs (`allowInInput: true`) |
| `Mod+Z` | Undo | |
| `Mod+Shift+Z` / `Ctrl+Y` | Redo | |
| `Mod+D` | Duplicate selected block | Ignored for `static` / `locked` blocks |
| `Mod+C` | Copy selected block | Persists to `localStorage` |
| `Mod+V` | Paste after selected block | Works across pages and browser tabs |
| `Delete` / `Backspace` | Remove selected block | Ignored while typing and for `static` / `locked` blocks |
| `Alt+ArrowUp` / `Alt+ArrowDown` | Move block up / down among siblings | Ignored for `static` / `locked` blocks |
| `ArrowUp` / `ArrowDown` | Select previous / next block in tree order | |
| `I` | Toggle inspector | |
| `Mod+B` | Toggle sidebar | |
| `Escape` | Cancel direct edit, or deselect block | |

`Mod` maps to `Cmd` on macOS and `Ctrl` on Windows/Linux. Shortcuts are also forwarded from the preview iframe when focused.

## Cross-Page & Cross-Tab Copy/Paste

Copied blocks are serialized to `localStorage` under the versioned key `pagekit:clipboard:v1`. A `storage` event listener syncs clipboard updates across open editor tabs so copying a block in one tab or page immediately enables **Paste After** in another.

If `localStorage` is unavailable or quota is exceeded, the editor falls back gracefully to the in-memory clipboard.

## Layers Panel Controls

- **Search**: Filter blocks by name, type, `semanticId`, or ID while keeping ancestor context visible.
- **Hide / Show**: Hover eye icon calls `engine.toggleBlock(blockId)`.
- **Lock / Unlock**: Hover lock icon toggles `block.locked`. Locked blocks cannot be moved via drag-and-drop, edited inline, duplicated, or deleted via shortcuts.
- **Rename**: Double-click a block label to edit inline and save with `Enter` (via `engine.setBlockName(blockId, name)`).
