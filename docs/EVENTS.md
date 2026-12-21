# Events Reference

Pagekit exposes two event buses:

- **`editor.events`** (`@pagekitjs/event-bus`) — UI, lifecycle, inspector, direct edit, context menu, and debounced preview updates.
- **`editor.engine.on(...)`** — Synchronous page/block mutations and undo/redo history events.

## `editor.events`

### Save & Updates

| Event | Payload | When Fired |
| --- | --- | --- |
| `save:start` | `{}` | `editor.save()` begins |
| `save:success` | `{}` | `onSave` resolves |
| `save:error` | `{ error }` | `onSave` rejects |
| `updates` | `UpdatesEvent` | Debounced engine updates sent to preview |

### UI & Layout

| Event | Payload | When Fired |
| --- | --- | --- |
| `ui:block:select` | `{ blockId }` | Selected block changes |
| `ui:block:clear-selection` | `{ blockId: null }` | Selection is cleared |
| `ui:modal:open` | `{ modalId }` | Modal opened |
| `ui:modal:close` | `{ modalId }` | Modal closed |
| `ui:shortcuts:change` | `{}` | Shortcut registered or removed |
| `ui:theme:change` | `{ theme }` | Theme switched (`'light' \| 'dark'`) |
| `ui:clipboard:copy` | `{ block }` | Block copied to clipboard |
| `ui:clipboard:clear` | `{}` | Clipboard cleared |
| `ui:sidebar:toggle` | `{ collapsed }` | Sidebar collapsed or expanded |
| `ui:align-properties:toggle` | `{ align }` | Properties panel aligned `'left' \| 'right'` |
| `ui:toast-notify:settings` | `{ settings }` | Toast settings updated |
| `ui:blocks-display-mode:change` | `{ mode }` | Blocks display mode changed (`'panel' \| 'popover'`) |
| `ui:direct-edit-toolbar:change` | `{ show }` | Floating rich-text toolbar toggled |
| `ui:accessibility-panel:change` | `{ enabled }` | Accessibility Checks panel toggled |

### Inspector & Blocks Popover

| Event | Payload | When Fired |
| --- | --- | --- |
| `inspector:enabled` | `{}` | Inspector mode enabled |
| `inspector:disabled` | `{}` | Inspector mode disabled |
| `blocks-popover:open` | `{ anchor, context }` | Blocks popover opened |
| `blocks-popover:close` | `undefined` | Blocks popover closed |

### Direct Edit

| Event | Payload | When Fired |
| --- | --- | --- |
| `direct-edit:start` | `{ blockId, propertyId, initialValue, format }` | User double-clicks `[data-edit]` |
| `direct-edit:change` | `{ blockId, propertyId, value, format }` | Debounced edit change |
| `direct-edit:end` | `{ blockId, propertyId, value, format, cancelled }` | Edit committed or cancelled |
| `direct-edit:cancel` | `{}` | Parent calls `cancelEdit()` |

### Context Menu

| Event | Payload | When Fired |
| --- | --- | --- |
| `context-menu:provider:register` | `{ providerId }` | Provider registered |
| `context-menu:provider:unregister` | `{ providerId }` | Provider unregistered |
| `context-menu:open` | `{ position, blockId, items }` | Menu opened |
| `context-menu:select` | `{ itemId, blockId }` | Menu item selected |
| `context-menu:close` | `{}` | Menu closed |

## `editor.engine` Events

Subscribe via `const unsubscribe = editor.engine.on(event, handler)`:

- `page:set`, `page:replace`, `region:replace`
- `block:insert`, `block:remove`, `block:toggle`, `block:move`, `block:duplicate`
- `block:property:set`, `block:update`, `blocks:patch`
- `undo`, `redo`
