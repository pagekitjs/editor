# Real-Time Preview Editing

This document covers the real-time editing infrastructure that enables direct manipulation of blocks in the preview iframe, context menus, and immediate visual feedback.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Direct Editing](#direct-editing)
  - [Registering Editable Properties](#registering-editable-properties)
  - [Configuration Options](#configuration-options)
  - [Events](#direct-edit-events)
- [Context Menus](#context-menus)
  - [Built-in Actions](#built-in-actions)
  - [Custom Providers](#custom-providers)
  - [Menu Item Structure](#menu-item-structure)
- [Immediate Update Mode](#immediate-update-mode)
- [Vue Composables](#vue-composables)
- [Complete Plugin Example](#complete-plugin-example)
- [API Reference](#api-reference)

## Overview

The real-time editing system allows users to:

1. **Direct Edit** - Double-click on text content in the preview to edit it in place
2. **Context Menu** - Right-click on blocks for quick actions
3. **Immediate Updates** - See changes instantly without debounce delay

These features are exposed through the `editor.directEdit` and `editor.contextMenu` managers.

## Architecture

```
┌─────────────────────────────────────────────────────────────────┐
│                        Editor (Parent)                          │
│  ┌──────────────┐  ┌───────────────────┐  ┌─────────────────┐  │
│  │DirectEdit    │  │ContextMenu        │  │Inspector        │  │
│  │Manager       │  │Manager            │  │Manager          │  │
│  └──────┬───────┘  └────────┬──────────┘  └────────┬────────┘  │
│         │                   │                      │            │
│         └───────────────────┼──────────────────────┘            │
│                             │                                   │
│                      ┌──────▼──────┐                            │
│                      │PreviewManager│                           │
│                      │ (messenger)  │                           │
│                      └──────┬──────┘                            │
└─────────────────────────────┼───────────────────────────────────┘
                              │ postMessage
┌─────────────────────────────▼───────────────────────────────────┐
│                      Preview Iframe                             │
│  ┌──────────────────┐  ┌───────────────────┐  ┌─────────────┐  │
│  │DirectEditHandler │  │ContextMenuHandler │  │Inspector    │  │
│  │                  │  │                   │  │             │  │
│  │- contenteditable │  │- contextmenu      │  │- click      │  │
│  │- input events    │  │  event handling   │  │- hover      │  │
│  └──────────────────┘  └───────────────────┘  └─────────────┘  │
└─────────────────────────────────────────────────────────────────┘
```

## Direct Editing

Direct editing allows users to double-click on text content in the preview iframe and edit it in place. Changes are immediately reflected in the engine and propagated through the system.

### Registering Editable Properties

Use the `DirectEditManager` to register which block properties support direct editing:

```typescript
// Simple registration - text content
editor.directEdit.registerTextProperty('text', 'content');

// With configuration options
editor.directEdit.registerTextProperty('heading', 'text', {
  selector: 'h1, h2, h3, h4, h5, h6',
  multiline: false,
  placeholder: 'Enter heading...',
});

// Full registration with DirectEditableProperty
editor.directEdit.registerEditable({
  blockType: 'button',
  propertyId: 'text',
  config: {
    selector: 'a, button',
    multiline: false,
    placeholder: 'Button text',
  },
});

// Register multiple at once
editor.directEdit.registerEditables([
  { blockType: 'text', propertyId: 'content', config: { multiline: true } },
  { blockType: 'heading', propertyId: 'text', config: { multiline: false } },
]);
```

### Configuration Options

The `DirectEditConfig` interface:

```typescript
interface DirectEditConfig {
  /**
   * CSS selector to find the editable element within the block.
   * If not provided, the block element itself becomes editable.
   * 
   * @example 'h1, h2, h3' - Target heading elements
   * @example '.editable-text' - Target elements with a specific class
   */
  selector?: string;

  /**
   * Allow multi-line editing (Enter creates new lines).
   * When false, Enter confirms the edit.
   * 
   * @default false
   */
  multiline?: boolean;

  /**
   * Placeholder text shown when the content is empty.
   */
  placeholder?: string;
}
```

### Direct Edit Events

Listen for direct edit events on the editor:

```typescript
// When editing starts (user double-clicks)
editor.events.on('direct-edit:start', (data) => {
  console.log('Started editing:', data.blockId, data.propertyId);
  console.log('Initial value:', data.initialValue);
});

// When content changes (each keystroke)
editor.events.on('direct-edit:change', (data) => {
  console.log('Content changed:', data.value);
});

// When editing ends (blur or Enter/Escape)
editor.events.on('direct-edit:end', (data) => {
  if (data.cancelled) {
    console.log('Edit cancelled, original value restored');
  } else {
    console.log('Edit saved:', data.value);
  }
});

// When an editable is registered
editor.events.on('direct-edit:register', (data) => {
  console.log('Registered editable:', data.config);
});
```

### Cancelling Edits

To programmatically cancel an active edit:

```typescript
if (editor.directEdit.isEditing()) {
  editor.directEdit.cancelEdit(); // Restores original value
}
```

## Context Menus

Context menus appear when users right-click on blocks in the preview. They provide quick access to common actions.

### Built-in Actions

The system includes a default provider with these actions:

| Action | Description | Shortcut |
|--------|-------------|----------|
| Select | Select the block | Click |
| Move Up | Move block before sibling | ⌘↑ |
| Move Down | Move block after sibling | ⌘↓ |
| Duplicate | Create a copy | ⌘D |
| Copy | Copy to clipboard | ⌘C |
| Enable/Disable | Toggle block visibility | ⌘/ |
| Remove | Delete the block | ⌫ |

Note: Move, Duplicate, and Remove are hidden for `static` blocks.

### Custom Providers

Register custom context menu providers to add your own actions:

```typescript
editor.contextMenu.registerProvider({
  id: 'my-plugin',
  getItems: (context) => {
    // context contains: blockId, blockType, position
    
    return [
      {
        id: 'my-action',
        label: 'My Custom Action',
        icon: '⚡', // Optional: emoji or HTML string
        shortcut: '⌘M', // Optional: keyboard hint
        action: () => {
          // Your action logic
          console.log('Action triggered for:', context.blockId);
        },
      },
      {
        id: 'separator-1',
        label: '',
        separator: true, // Creates a visual divider
      },
      {
        id: 'disabled-action',
        label: 'Unavailable Action',
        disabled: true, // Grayed out, not clickable
      },
      {
        id: 'submenu',
        label: 'More Options',
        children: [ // Nested menu items
          { id: 'sub-1', label: 'Option 1', action: () => {} },
          { id: 'sub-2', label: 'Option 2', action: () => {} },
        ],
      },
    ];
  },
});
```

### Menu Item Structure

```typescript
interface ContextMenuItem {
  /** Unique identifier for this item */
  id: string;
  
  /** Display label */
  label: string;
  
  /** Optional icon (emoji string or HTML) */
  icon?: string;
  
  /** Optional keyboard shortcut hint */
  shortcut?: string;
  
  /** Whether the item is disabled (grayed out) */
  disabled?: boolean;
  
  /** If true, renders as a separator line */
  separator?: boolean;
  
  /** Nested menu items for submenus */
  children?: ContextMenuItem[];
  
  /** Handler called when item is selected */
  action?: () => void;
}
```

### Context Menu Events

```typescript
// When menu opens
editor.events.on('context-menu:open', (data) => {
  console.log('Menu opened for block:', data.blockId);
  console.log('Position:', data.position);
  console.log('Items:', data.items);
});

// When an item is selected
editor.events.on('context-menu:select', (data) => {
  console.log('Selected:', data.itemId, 'for block:', data.blockId);
});

// When menu closes
editor.events.on('context-menu:close', () => {
  console.log('Menu closed');
});

// When a provider is registered/unregistered
editor.events.on('context-menu:provider:register', (data) => {
  console.log('Provider registered:', data.providerId);
});
```

### Programmatic Control

```typescript
// Open context menu programmatically
editor.contextMenu.open(
  { x: 100, y: 200 }, // Position
  { blockId: 'block-1', blockType: 'text', position: { x: 100, y: 200 } }
);

// Close the menu
editor.contextMenu.close();

// Trigger an item selection
editor.contextMenu.selectItem('my-action');
```

## Immediate Update Mode

During direct editing, the system bypasses the normal debounce delay (default 150ms) to provide instant visual feedback. This is automatic and requires no configuration.

The immediate mode is controlled by the `DirectEditManager` and integrates with `watchEngineUpdates`:

```typescript
// In watch-engine-updates.ts
watchEngineUpdates(engine, {
  debounceMs: 150,
  // When this returns true, updates are immediate
  isImmediateMode: () => editor.directEdit.isImmediateMode(),
  onUpdates: (updates) => {
    // Send to preview...
  },
});
```

### How It Works

1. User double-clicks to start editing
2. `DirectEditManager` sets `immediateMode = true`
3. Each keystroke triggers `block:property:set` event
4. `watchEngineUpdates` detects immediate mode
5. Updates are sent synchronously (no debounce)
6. User sees changes instantly in preview
7. When editing ends, `immediateMode = false`
8. Normal debounced updates resume

## Vue Composables

For use within Vue components:

### useDirectEdit

```typescript
import { useDirectEdit } from '@pagekitjs/editor';

// In a Vue component setup
const {
  // State
  state,           // Full reactive state
  activeEdit,      // Current edit: { blockId, propertyId, initialValue, rect } | null
  isEditing,       // Boolean computed
  isImmediateMode, // Boolean computed
  
  // Registration
  registerEditable,      // (config: DirectEditableProperty) => void
  unregisterEditable,    // (blockType, propertyId) => void
  registerEditables,     // (configs: DirectEditableProperty[]) => void
  registerTextProperty,  // (blockType, propertyId, config?) => void
  
  // Query
  isPropertyEditable,        // (blockType, propertyId) => boolean
  getEditablesForBlockType,  // (blockType) => DirectEditableProperty[]
  
  // Control
  cancelEdit,  // () => void
} = useDirectEdit();
```

### useContextMenu

```typescript
import { useContextMenu } from '@pagekitjs/editor';

// In a Vue component setup
const {
  // State
  state,     // Full reactive state
  isOpen,    // Boolean computed
  position,  // { x, y } computed
  items,     // ContextMenuItem[] computed
  blockId,   // string | null computed
  blockType, // string | null computed
  
  // Provider registration
  registerProvider,    // (provider: ContextMenuProvider) => void
  unregisterProvider,  // (providerId: string) => void
  
  // Control
  open,        // (position, context) => void
  close,       // () => void
  selectItem,  // (itemId: string) => void
} = useContextMenu();
```

## Complete Plugin Example

Here's a complete plugin demonstrating all features:

```typescript
import type { ComposeEditorPlugin } from '@pagekitjs/editor';

const RealTimeEditingPlugin: ComposeEditorPlugin = ({ editor }) => {
  // ================================
  // DIRECT EDIT SETUP
  // ================================
  
  // Register text blocks for direct editing
  editor.directEdit.registerTextProperty('text', 'content', {
    multiline: true,
    placeholder: 'Enter text...',
  });
  
  // Register headings with selector
  editor.directEdit.registerEditable({
    blockType: 'heading',
    propertyId: 'text',
    config: {
      selector: 'h1, h2, h3, h4, h5, h6',
      multiline: false,
    },
  });
  
  // Register buttons
  editor.directEdit.registerTextProperty('button', 'text', {
    selector: 'a, button',
    multiline: false,
    placeholder: 'Button',
  });
  
  // ================================
  // CONTEXT MENU SETUP
  // ================================
  
  editor.contextMenu.registerProvider({
    id: 'my-plugin',
    getItems: (context) => {
      const items = [];
      
      // Show hint for editable blocks
      const editables = editor.directEdit.getEditablesForBlockType(context.blockType);
      if (editables.length > 0) {
        items.push({
          id: 'edit-hint',
          label: '💡 Double-click to edit',
          disabled: true,
        });
        items.push({ id: 'sep', label: '', separator: true });
      }
      
      // Add custom actions
      items.push({
        id: 'log-block',
        label: 'Log to Console',
        icon: '📋',
        action: () => {
          const block = editor.engine.getBlockById(context.blockId);
          console.log('Block data:', block);
        },
      });
      
      // Conditional action
      const block = editor.engine.getBlockById(context.blockId);
      if (block?.properties?.content?.length > 100) {
        items.push({
          id: 'truncate',
          label: 'Truncate Text',
          action: () => {
            const content = block.properties.content;
            editor.engine.setBlockProperty(
              context.blockId,
              'content',
              content.substring(0, 100) + '...'
            );
          },
        });
      }
      
      return items;
    },
  });
  
  // ================================
  // EVENT LOGGING (Development)
  // ================================
  
  if (process.env.NODE_ENV === 'development') {
    editor.events.on('direct-edit:start', console.log);
    editor.events.on('direct-edit:end', console.log);
    editor.events.on('context-menu:select', console.log);
  }
};

export default RealTimeEditingPlugin;
```

## API Reference

### DirectEditManager

| Method | Description |
|--------|-------------|
| `registerEditable(config)` | Register a property for direct editing |
| `unregisterEditable(blockType, propertyId)` | Remove a registration |
| `registerEditables(configs)` | Register multiple properties |
| `registerTextProperty(blockType, propertyId, config?)` | Convenience method for text properties |
| `isEditable(blockType, propertyId)` | Check if a property is registered |
| `getEditablesForBlockType(blockType)` | Get all editables for a block type |
| `cancelEdit()` | Cancel the current edit session |
| `isEditing()` | Check if currently editing |
| `isImmediateMode()` | Check if immediate mode is active |

### ContextMenuManager

| Method | Description |
|--------|-------------|
| `registerProvider(provider)` | Register a menu item provider |
| `unregisterProvider(providerId)` | Remove a provider |
| `open(position, context)` | Open the menu programmatically |
| `close()` | Close the menu |
| `selectItem(itemId)` | Trigger an item selection |

### Types

```typescript
// Direct Edit Types
interface DirectEditConfig {
  selector?: string;
  multiline?: boolean;
  placeholder?: string;
}

interface DirectEditableProperty {
  blockType: string;
  propertyId: string;
  config: DirectEditConfig;
}

// Context Menu Types
interface ContextMenuItem {
  id: string;
  label: string;
  icon?: string;
  shortcut?: string;
  disabled?: boolean;
  separator?: boolean;
  children?: ContextMenuItem[];
  action?: () => void;
}

interface ContextMenuContext {
  blockId: string;
  blockType: string;
  position: { x: number; y: number };
}

interface ContextMenuProvider {
  id: string;
  getItems: (context: ContextMenuContext) => ContextMenuItem[];
}
```

## Best Practices

1. **Selector Specificity**: Use specific CSS selectors to target the exact element users should edit
2. **Placeholder Text**: Always provide placeholder text for empty fields
3. **Multiline Decision**: Set `multiline: false` for single-line content like headings and buttons
4. **Context Menu Organization**: Use separators to group related actions
5. **Disabled Items**: Use disabled items for hints or unavailable actions
6. **Event Cleanup**: Unregister providers when plugins are unloaded
7. **Error Handling**: Wrap action callbacks in try/catch and provide user feedback

## Troubleshooting

### Direct edit not working

1. Check that the block type is registered: `editor.directEdit.isEditable(blockType, propertyId)`
2. Verify the selector matches elements in the rendered HTML
3. Ensure the inspector is enabled
4. Check browser console for errors

### Context menu not appearing

1. Verify inspector is enabled
2. Check that right-click is on a block with `[data-block]` attribute
3. Look for JavaScript errors in the console

### Updates not immediate

1. Confirm direct editing is active: `editor.directEdit.isEditing()`
2. Check that `isImmediateMode()` returns true during editing
3. Verify the engine watcher is configured with `isImmediateMode` callback

---

## See Also

- [Getting Started](./GETTING_STARTED.md)
- [Core API & Theming](./CORE_API.md)
- [Debugging & Troubleshooting](./DEBUGGING.md)
