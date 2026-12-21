import type { EventBus } from '@pagekitjs/event-bus';
import type { Engine } from '@pagekitjs/core';
import type { ContextMenuItem, ContextMenuProvider, ContextMenuContext } from '@pagekitjs/types';
import type { PreviewManager } from './preview';
import type { UIManager } from './ui';
import { deserializeClipboardBlock, serializeClipboardBlock } from '../composables/clipboard';
import { getRegionId } from '@pagekitjs/core';

const CLIPBOARD_STORAGE_KEY = 'pagekit:clipboard:v1';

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
    // Open the context menu without changing inspector selection
    this.open(data.position, {
      blockId: data.blockId,
      blockType: data.blockType,
      position: data.position,
    });
  }

  /**
   * Collect items from all registered providers, filter hidden items, and sort by order
   */
  private collectItems(context: ContextMenuContext): ContextMenuItem[] {
    const collected: Array<{ item: ContextMenuItem; index: number }> = [];

    this.state.providers.forEach((provider) => {
      try {
        const items = provider.getItems(context);
        for (const item of items) {
          collected.push({ item, index: collected.length });
        }
      } catch (error) {
        console.error(`Error getting context menu items from provider ${provider.id}:`, error);
      }
    });

    const filterAndSort = (entries: Array<{ item: ContextMenuItem; index: number }>): ContextMenuItem[] => {
      return entries
        .filter(({ item }) => !item.hidden)
        .sort((a, b) => {
          const orderDiff = (a.item.order ?? 0) - (b.item.order ?? 0);
          return orderDiff !== 0 ? orderDiff : a.index - b.index;
        })
        .map(({ item }) => {
          if (item.children?.length) {
            return {
              ...item,
              children: filterAndSort(item.children.map((child, idx) => ({ item: child, index: idx }))),
            };
          }
          return item;
        });
    };

    return filterAndSort(collected);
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

        const icons = {
          moveUp:
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 6.75 12 3m0 0 3.75 3.75M12 3v18"/></svg>',
          moveDown:
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25 12 21m0 0-3.75-3.75M12 21V3"/></svg>',
          duplicate:
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M15.75 17.25v3.375c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V7.875c0-.621.504-1.125 1.125-1.125H6.75m9 0H18a1.125 1.125 0 0 1 1.125 1.125v9.75c0 .621-.504 1.125-1.125 1.125h-9.75a1.125 1.125 0 0 1-1.125-1.125V4.875c0-.621.504-1.125 1.125-1.125h6.75a1.125 1.125 0 0 1 1.125 1.125Z"/></svg>',
          copy: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M8.25 7.5V6.108c0-1.135.845-2.098 1.976-2.192.373-.03.748-.057 1.123-.08M15.75 18H18a2.25 2.25 0 0 0 2.25-2.25V6.108c0-1.135-.845-2.098-1.976-2.192a48.424 48.424 0 0 0-1.123-.08M15.75 18.75v-1.875a3.375 3.375 0 0 0-3.375-3.375h-1.5a1.125 1.125 0 0 1-1.125-1.125v-1.5A3.375 3.375 0 0 0 6.375 7.5H5.25m11.9-3.664A2.251 2.251 0 0 0 15 2.25h-1.5a2.251 2.251 0 0 0-2.15 1.586m5.8 0c.065.21.1.433.1.664v.75h-6V4.5c0-.231.035-.454.1-.664M6.75 7.5H4.875c-.621 0-1.125.504-1.125 1.125v12c0 .621.504 1.125 1.125 1.125h9.75c.621 0 1.125-.504 1.125-1.125V16.5a9 9 0 0 0-9-9Z"/></svg>',
          paste:
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M15.666 3.888A2.25 2.25 0 0 0 13.5 2.25h-3c-1.03 0-1.9.693-2.166 1.638m7.332 0c.055.194.084.4.084.612v0a.75.75 0 0 1-.75.75H9a.75.75 0 0 1-.75-.75v0c0-.212.03-.418.084-.612m7.332 0c.646.049 1.288.11 1.927.184 1.1.128 1.907 1.077 1.907 2.185V19.5a2.25 2.25 0 0 1-2.25 2.25H6.75A2.25 2.25 0 0 1 4.5 19.5V6.257c0-1.108.806-2.057 1.907-2.185a48.208 48.208 0 0 1 1.927-.184"/></svg>',
          eye: '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M2.036 12.322a1.012 1.012 0 0 1 0-.639C3.423 7.51 7.36 4.5 12 4.5c4.638 0 8.573 3.007 9.963 7.178.07.207.07.431 0 .639C20.577 16.49 16.64 19.5 12 19.5c-4.638 0-8.573-3.007-9.963-7.178Z"/><path stroke-linecap="round" stroke-linejoin="round" d="M15 12a3 3 0 1 1-6 0 3 3 0 0 1 6 0Z"/></svg>',
          eyeSlash:
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="M3.98 8.223A10.477 10.477 0 0 0 1.934 12C3.226 16.338 7.244 19.5 12 19.5c.993 0 1.953-.138 2.863-.395M6.228 6.228A10.451 10.451 0 0 1 12 4.5c4.756 0 8.773 3.162 10.065 7.498a10.522 10.522 0 0 1-4.293 5.774M6.228 6.228 3 3m3.228 3.228 3.65 3.65m7.894 7.894L21 21m-3.228-3.228-3.65-3.65m0 0a3 3 0 1 0-4.243-4.243m4.242 4.242L9.88 9.88"/></svg>',
          trash:
            '<svg class="w-4 h-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.75"><path stroke-linecap="round" stroke-linejoin="round" d="m14.74 9-.346 9m-4.788 0L9.26 9m9.968-3.21c.342.052.682.107 1.022.166m-1.022-.165L18.16 19.673a2.25 2.25 0 0 1-2.244 2.077H8.084a2.25 2.25 0 0 1-2.244-2.077L4.772 5.79m14.456 0a48.108 48.108 0 0 0-3.478-.397m-12 .562c.34-.059.68-.114 1.022-.165m0 0a48.11 48.11 0 0 1 3.478-.397m7.5 0v-.916c0-1.18-.91-2.164-2.09-2.201a51.964 51.964 0 0 0-3.32 0c-1.18.037-2.09 1.022-2.09 2.201v.916m7.5 0a48.667 48.667 0 0 0-7.5 0"/></svg>',
        };

        // Move actions (hidden if static)
        items.push({
          id: 'move-up',
          label: 'Move Up',
          icon: icons.moveUp,
          shortcut: '⌘↑',
          order: 10,
          hidden: isStatic,
          disabled: !this.canMoveUp(context.blockId),
          action: () => {
            this.moveBlockUp(context.blockId);
          },
        });

        items.push({
          id: 'move-down',
          label: 'Move Down',
          icon: icons.moveDown,
          shortcut: '⌘↓',
          order: 20,
          hidden: isStatic,
          disabled: !this.canMoveDown(context.blockId),
          action: () => {
            this.moveBlockDown(context.blockId);
          },
        });

        items.push({ id: 'sep-2', label: '', separator: true, order: 25, hidden: isStatic });

        // Duplicate (hidden if static)
        items.push({
          id: 'duplicate',
          label: 'Duplicate',
          icon: icons.duplicate,
          shortcut: '⌘D',
          order: 30,
          hidden: isStatic,
          action: () => {
            this.engine.duplicateBlock(context.blockId);
          },
        });

        // Copy / Paste
        items.push({
          id: 'copy',
          label: 'Copy',
          icon: icons.copy,
          shortcut: '⌘C',
          order: 40,
          action: () => {
            try {
              const blockStructure = this.engine.exportBlockAsNestedStructure(context.blockId);
              this.ui.copyBlock(blockStructure);
              if (typeof window !== 'undefined' && window.localStorage) {
                window.localStorage.setItem(CLIPBOARD_STORAGE_KEY, serializeClipboardBlock(blockStructure));
              }
            } catch {
              // Block not found
            }
          },
        });

        const copiedBlock = this.getCopiedBlock();
        const canPaste = Boolean(copiedBlock && this.canPasteAfter(context.blockId, copiedBlock.type));
        items.push({
          id: 'paste-after',
          label: 'Paste After',
          icon: icons.paste,
          shortcut: '⌘V',
          order: 50,
          hidden: !copiedBlock,
          disabled: !canPaste,
          action: () => {
            this.pasteBlockAfter(context.blockId);
          },
        });

        // Separator
        items.push({ id: 'sep-3', label: '', separator: true, order: 55 });

        // Toggle enabled/disabled
        items.push({
          id: 'toggle',
          label: isDisabled ? 'Enable' : 'Disable',
          icon: isDisabled ? icons.eye : icons.eyeSlash,
          shortcut: '⌘/',
          order: 60,
          action: () => {
            this.engine.toggleBlock(context.blockId);
          },
        });

        // Remove (hidden if static)
        items.push({ id: 'sep-4', label: '', separator: true, order: 65, hidden: isStatic });

        items.push({
          id: 'remove',
          label: 'Remove',
          icon: icons.trash,
          shortcut: '⌫',
          order: 70,
          hidden: isStatic,
          action: () => {
            this.engine.removeBlock(context.blockId);
            this.ui.clearSelectedBlock();
          },
        });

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

  private getCopiedBlock() {
    let copied = this.ui.getCopiedBlock();
    if (!copied && typeof window !== 'undefined' && window.localStorage) {
      copied = deserializeClipboardBlock(window.localStorage.getItem(CLIPBOARD_STORAGE_KEY));
      if (copied) {
        this.ui.state.clipboard.copiedBlock = copied;
      }
    }
    return copied;
  }

  private canPasteAfter(targetBlockId: string, copiedBlockType: string): boolean {
    const targetBlock = this.engine.getBlockById(targetBlockId);
    if (!targetBlock) {
      return false;
    }

    if (targetBlock.parentId) {
      const parentBlock = this.engine.getBlockById(targetBlock.parentId);
      if (!parentBlock || parentBlock.static || parentBlock.locked) {
        return false;
      }

      if (!this.engine.getBlocksManager().canBeChild(copiedBlockType, parentBlock.type)) {
        return false;
      }
    }

    return true;
  }

  private pasteBlockAfter(targetBlockId: string): void {
    const copied = this.getCopiedBlock();
    if (!copied || !this.canPasteAfter(targetBlockId, copied.type)) {
      return;
    }

    const rawCopied = toRaw(copied);
    const targetBlock = this.engine.getBlockById(targetBlockId);
    if (!targetBlock) {
      return;
    }

    if (targetBlock.parentId) {
      const parent = this.engine.getBlockById(targetBlock.parentId);
      if (!parent) return;
      const index = parent.children.indexOf(targetBlockId) + 1;
      this.engine.pasteBlock(rawCopied, { parentId: targetBlock.parentId, index });
    } else {
      const page = this.engine.getPage();
      const region = page.regions.find((r) => r.blocks.includes(targetBlockId));
      if (!region) return;
      const index = region.blocks.indexOf(targetBlockId) + 1;
      this.engine.pasteBlock(rawCopied, { regionId: getRegionId(region), index });
    }
  }
}
