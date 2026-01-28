import type { WindowMessenger } from '@composely/messenger';
import type { WindowMessages } from '@composely/types';

export class ContextMenuHandler {
  private messenger: WindowMessenger<WindowMessages>;
  private enabled = false;

  constructor(messenger: WindowMessenger<WindowMessages>) {
    this.messenger = messenger;

    // Listen for editor messages
    this.messenger.listen('composely.context-menu.close', () => {
      // Context menu is managed by the editor, nothing to do here
    });

    // Setup event listeners
    this.setupEventListeners();
  }

  /**
   * Enable context menu functionality
   */
  enable(): void {
    this.enabled = true;
  }

  /**
   * Disable context menu functionality
   */
  disable(): void {
    this.enabled = false;
  }

  /**
   * Setup global event listeners
   */
  private setupEventListeners(): void {
    document.addEventListener('contextmenu', this.handleContextMenu.bind(this), { capture: true });
  }

  /**
   * Handle right-click context menu
   */
  private handleContextMenu(e: MouseEvent): void {
    if (!this.enabled) {
      return;
    }

    const target = e.target as HTMLElement;
    const blockElement = target.closest('[data-block]') as HTMLElement;

    if (!blockElement) {
      return;
    }

    const blockId = blockElement.dataset.block;
    const blockType = blockElement.dataset.blockType;

    if (!blockId) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    // Send context menu request to editor
    this.messenger.send('composely.context-menu.request', {
      blockId,
      blockType: blockType || 'unknown',
      position: {
        x: e.clientX,
        y: e.clientY,
      },
    });
  }
}
