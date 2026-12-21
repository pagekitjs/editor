import type { EventBus } from '@pagekitjs/event-bus';
import type { Engine } from '@pagekitjs/core';
import type { ContextMenuItem, ContextMenuProvider, ContextMenuContext } from '@pagekitjs/types';
import type { PreviewManager } from './preview';
import type { UIManager } from './ui';

export interface ContextMenuState {
  isOpen: boolean;
  position: { x: number; y: number };
  items: ContextMenuItem[];
  blockId: string | null;
  blockType: string | null;
  providers: Map<string, ContextMenuProvider>;
}

export class ContextMenuManager {
  public readonly state: ContextMenuState;
  private events: EventBus;
  private preview: PreviewManager;
  private ui: UIManager;
  private engine: Engine;

  constructor(events: EventBus, preview: PreviewManager, ui: UIManager, engine: Engine) {
    this.events = events;
    this.preview = preview;
    this.ui = ui;
    this.engine = engine;

    this.state = reactive({
      isOpen: false,
      position: { x: 0, y: 0 },
      items: [],
      blockId: null,
      blockType: null,
      providers: new Map(),
    });

    // Register the built-in actions provider
    this.registerBuiltInProvider();

    // Listen for context menu requests and clicks from preview (persists across frame reloads)
    this.preview.onMessage('pagekit.context-menu.request', (data) => {
      this.handleContextMenuRequest(data);
    });

    this.preview.onMessage('pagekit.preview.click', () => {
      this.close();
    });
  }

  /**
   * Register a context menu provider.
   * Providers supply menu items based on the context (selected block, etc.)
   */
  registerProvider(provider: ContextMenuProvider): void {
    this.state.providers.set(provider.id, provider);
    this.events.emit('context-menu:provider:register', { providerId: provider.id });
  }

  /**
   * Unregister a context menu provider
   */
  unregisterProvider(providerId: string): void {
    this.state.providers.delete(providerId);
    this.events.emit('context-menu:provider:unregister', { providerId });
  }

  /**
   * Open the context menu at a specific position with items
   */
  open(position: { x: number; y: number }, context: ContextMenuContext): void {
    // Collect items from all providers
    const items = this.collectItems(context);

    this.state.isOpen = true;
    this.state.position = position;
    this.state.items = items;
    this.state.blockId = context.blockId;
    this.state.blockType = context.blockType;

    this.events.emit('context-menu:open', {
      position,
      blockId: context.blockId,
      items,
    });
  }

  /**
   * Close the context menu
   */
  close(): void {
    if (!this.state.isOpen) {
      return;
    }

    this.state.isOpen = false;
    this.state.items = [];
    this.state.blockId = null;
    this.state.blockType = null;

    this.preview.sendMessage('pagekit.context-menu.close');
    this.events.emit('context-menu:close', {});
  }

  /**
   * Handle item selection
   */
  selectItem(itemId: string): void {
    const item = this.findItemById(this.state.items, itemId);

    if (!item) {
      return;
    }

    // Execute the item's action if it has one
    if (item.action && !item.disabled) {
      item.action();
    }

    this.events.emit('context-menu:select', {
      itemId,
      blockId: this.state.blockId,
    });

    // Close the menu after selection (unless it has children)
    if (!item.children?.length) {
      this.close();
    }
  }

  /**
   * Handle context menu request from preview
   */
  private handleContextMenuRequest(data: {
    blockId: string;
    blockType: string;
    position: { x: number; y: number };
  }): void {
    // Select the block first
    this.ui.setSelectedBlock(data.blockId);

    // Open the context menu
    this.open(data.position, {
      blockId: data.blockId,
      blockType: data.blockType,
      position: data.position,
    });
  }

  /**
   * Collect items from all registered providers
   */
  private collectItems(context: ContextMenuContext): ContextMenuItem[] {
    const allItems: ContextMenuItem[] = [];

    this.state.providers.forEach((provider) => {
      try {
        const items = provider.getItems(context);
        allItems.push(...items);
      } catch (error) {
        console.error(`Error getting context menu items from provider ${provider.id}:`, error);
      }
    });

    return allItems;
  }

  /**
   * Find an item by its ID (recursively searches children)
   */
  private findItemById(items: ContextMenuItem[], itemId: string): ContextMenuItem | null {
    for (const item of items) {
      if (item.id === itemId) {
        return item;
      }
      if (item.children) {
        const found = this.findItemById(item.children, itemId);
        if (found) {
          return found;
        }
      }
    }
    return null;
  }

  /**
   * Register the built-in actions provider with common block actions
   */
  private registerBuiltInProvider(): void {
    this.registerProvider({
      id: 'pagekit:built-in',
      getItems: (context: ContextMenuContext): ContextMenuItem[] => {
        const page = this.engine.getPage();
        const block = page.blocks[context.blockId];

        if (!block) {
          return [];
        }

        const isStatic = block.static === true;
        const isDisabled = block.disabled === true;

        const items: ContextMenuItem[] = [];

        // Select action
        items.push({
          id: 'select',
          label: 'Select',
          shortcut: 'Click',
          action: () => {
            this.ui.setSelectedBlock(context.blockId);
          },
        });

        // Separator
        items.push({ id: 'sep-1', label: '', separator: true });

        // Move actions (if not static)
        if (!isStatic) {
          items.push({
            id: 'move-up',
            label: 'Move Up',
            shortcut: '⌘↑',
            disabled: !this.canMoveUp(context.blockId),
            action: () => {
              this.moveBlockUp(context.blockId);
            },
          });

          items.push({
            id: 'move-down',
            label: 'Move Down',
            shortcut: '⌘↓',
            disabled: !this.canMoveDown(context.blockId),
            action: () => {
              this.moveBlockDown(context.blockId);
            },
          });

          items.push({ id: 'sep-2', label: '', separator: true });
        }

        // Duplicate (if not static)
        if (!isStatic) {
          items.push({
            id: 'duplicate',
            label: 'Duplicate',
            shortcut: '⌘D',
            action: () => {
              this.engine.duplicateBlock(context.blockId);
            },
          });
        }

        // Copy/Paste
        items.push({
          id: 'copy',
          label: 'Copy',
          shortcut: '⌘C',
          action: () => {
            try {
              const blockStructure = this.engine.exportBlockAsNestedStructure(context.blockId);
              this.ui.copyBlock(blockStructure);
            } catch {
              // Block not found
            }
          },
        });

        // Separator
        items.push({ id: 'sep-3', label: '', separator: true });

        // Toggle enabled/disabled
        items.push({
          id: 'toggle',
          label: isDisabled ? 'Enable' : 'Disable',
          shortcut: '⌘/',
          action: () => {
            this.engine.toggleBlock(context.blockId);
          },
        });

        // Remove (if not static)
        if (!isStatic) {
          items.push({ id: 'sep-4', label: '', separator: true });

          items.push({
            id: 'remove',
            label: 'Remove',
            shortcut: '⌫',
            action: () => {
              this.engine.removeBlock(context.blockId);
              this.ui.clearSelectedBlock();
            },
          });
        }

        return items;
      },
    });
  }

  /**
   * Move a block up in its container
   */
  private moveBlockUp(blockId: string): void {
    const page = this.engine.getPage();
    const block = page.blocks[blockId];

    if (!block) {
      return;
    }

    if (block.parentId) {
      const parent = page.blocks[block.parentId];
      const index = parent?.children.indexOf(blockId) ?? -1;
      if (index > 0) {
        this.engine.moveBlock(blockId, { targetParentId: block.parentId, targetIndex: index - 1 });
      }
    } else {
      // Top-level block in a region
      for (const region of page.regions) {
        const index = region.blocks.indexOf(blockId);
        if (index > 0) {
          this.engine.moveBlock(blockId, { targetRegionId: region.id || region.name, targetIndex: index - 1 });
          return;
        }
      }
    }
  }

  /**
   * Move a block down in its container
   */
  private moveBlockDown(blockId: string): void {
    const page = this.engine.getPage();
    const block = page.blocks[blockId];

    if (!block) {
      return;
    }

    if (block.parentId) {
      const parent = page.blocks[block.parentId];
      const index = parent?.children.indexOf(blockId) ?? -1;
      if (index >= 0 && index < (parent?.children.length ?? 0) - 1) {
        this.engine.moveBlock(blockId, { targetParentId: block.parentId, targetIndex: index + 1 });
      }
    } else {
      // Top-level block in a region
      for (const region of page.regions) {
        const index = region.blocks.indexOf(blockId);
        if (index >= 0 && index < region.blocks.length - 1) {
          this.engine.moveBlock(blockId, { targetRegionId: region.id || region.name, targetIndex: index + 1 });
          return;
        }
      }
    }
  }

  /**
   * Check if a block can be moved up
   */
  private canMoveUp(blockId: string): boolean {
    const page = this.engine.getPage();
    const block = page.blocks[blockId];

    if (!block) {
      return false;
    }

    if (block.parentId) {
      const parent = page.blocks[block.parentId];
      const index = parent?.children.indexOf(blockId) ?? -1;
      return index > 0;
    } else {
      // Top-level block in a region
      for (const region of page.regions) {
        const index = region.blocks.indexOf(blockId);
        if (index > 0) {
          return true;
        }
      }
      return false;
    }
  }

  /**
   * Check if a block can be moved down
   */
  private canMoveDown(blockId: string): boolean {
    const page = this.engine.getPage();
    const block = page.blocks[blockId];

    if (!block) {
      return false;
    }

    if (block.parentId) {
      const parent = page.blocks[block.parentId];
      const index = parent?.children.indexOf(blockId) ?? -1;
      return index >= 0 && index < (parent?.children.length ?? 0) - 1;
    } else {
      // Top-level block in a region
      for (const region of page.regions) {
        const index = region.blocks.indexOf(blockId);
        if (index >= 0 && index < region.blocks.length - 1) {
          return true;
        }
      }
      return false;
    }
  }
}
