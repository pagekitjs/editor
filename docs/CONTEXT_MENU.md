# Context Menu

Right-clicking a block in the preview opens the editor's context menu **without auto-selecting the block** in the inspector. The menu targets the right-clicked block directly.

## Item Shape

```ts
export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: any; // HTML/SVG string, emoji/text, or Vue component (e.g. DeleteIcon)
  shortcut?: string;
  order?: number; // Sort order (lower appears first; defaults to 0)
  disabled?: boolean;
  hidden?: boolean; // Omit item from menu when true
  separator?: boolean;
  children?: ContextMenuItem[];
  action?: () => void;
}
```

### Ordering & Visibility

- **`order`**: Items collected from all providers are sorted ascending by `order ?? 0`, preserving registration order for ties.
- **`hidden`**: When `true`, the item is omitted from the rendered menu (recursively for `children` as well).
- **`disabled`**: When `true`, the item remains visible but dimmed and non-interactive.
- **`icon`**: Accepts either an HTML/SVG string, emoji/text, or a Vue component rendered via `<component :is="item.icon" />`.

## Built-in Items

| ID | Label | Order | Behavior |
| --- | --- | --- | --- |
| `move-up` | Move Up | `10` | Hidden for `static` blocks; disabled when first sibling |
| `move-down` | Move Down | `20` | Hidden for `static` blocks; disabled when last sibling |
| `duplicate` | Duplicate | `30` | Hidden for `static` blocks |
| `copy` | Copy | `40` | Copies block structure in memory and `localStorage` |
| `paste-after` | Paste After | `50` | Hidden when nothing is copied; disabled when incompatible |
| `toggle` | Enable / Disable | `60` | Toggles `block.disabled` |
| `remove` | Remove | `70` | Hidden for `static` blocks |

> The legacy `Select` item has been removed because clicking directly selects a block.

## Registering a Custom Provider

```ts
import DeleteIcon from './DeleteIcon.vue';

editor.contextMenu.registerProvider({
  id: 'my-plugin',
  getItems: (context) => {
    const hasCopied = Boolean(editor.ui.getCopiedBlock());

    return [
      {
        id: 'custom-paste',
        label: 'Paste Variant',
        order: 52,
        hidden: !hasCopied,
        icon: DeleteIcon,
        action: () => {
          console.log('Action on', context.blockId);
        },
      },
    ];
  },
});
```

## Events

- `context-menu:provider:register` — `{ providerId }`
- `context-menu:provider:unregister` — `{ providerId }`
- `context-menu:open` — `{ position, blockId, items }`
- `context-menu:select` — `{ itemId, blockId }`
- `context-menu:close` — `{}`
