import type { Block, WindowMessages } from '@pagekitjs/types';
import { createParentMessenger, WindowMessenger } from '@pagekitjs/messenger';
import { EventBus } from '@pagekitjs/event-bus';
import { Inspector } from './inspector';
import { KeyboardForwarder } from './keyboard-forwarder';
import { ContextMenuHandler } from './context-menu-handler';
import { DirectEditHandler } from './direct-edit-handler';
import { scanAccessibility } from './a11y-scanner';

export interface PreviewClientOptions {
  thinScrollbars?: boolean;
}

export interface PreviewClientEvents extends WindowMessages {
  [event: string]: any;

  'block.select': {
    blockId: string;
    block?: Block;
    blockType?: string;
    element: HTMLElement;
  };

  'block.deselect': {
    blockId: string;
    block?: Block;
    blockType?: string;
    element: HTMLElement;
  };
}

export class PreviewClient extends EventBus<PreviewClientEvents> {
  private messenger: WindowMessenger<WindowMessages>;
  private blocks = new Map<string, Block>();
  public inspector: Inspector;
  public keyboardForwarder: KeyboardForwarder;
  public contextMenu: ContextMenuHandler;
  public directEdit: DirectEditHandler;

  constructor(options: PreviewClientOptions = {}) {
    super();

    this.messenger = createParentMessenger(window.origin);
    this.inspector = new Inspector(this.messenger, this);
    this.keyboardForwarder = new KeyboardForwarder(this.messenger);
    this.contextMenu = new ContextMenuHandler(this.messenger, (blockId) => this.getBlock(blockId)?.type);
    this.directEdit = new DirectEditHandler(this.messenger);

    this.contextMenu.enable();
    this.directEdit.enable();

    if (options.thinScrollbars !== false) {
      this.injectThinScrollbarStyles();
    }

    this.messenger.listen('pagekit.preview.a11y-scan', () => {
      const issues = scanAccessibility(document);
      this.messenger.send('pagekit.preview.a11y-report', { issues });
    });

    this.messenger.listen('pagekit.inspector.enable', () => {
      this.contextMenu.enable();
      this.directEdit.enable();
    });

    this.messenger.listen('pagekit.inspector.disable', () => {
      this.contextMenu.disable();
      this.directEdit.disable();
    });

    this.initialize();
  }

  private initialize() {
    window.addEventListener('load', () => {
      this.messenger.send('pagekit.preview.ready', {});
      setTimeout(() => {
        this.sendPageData();
      }, 0);
    });

    this.messenger.listen('pagekit.editor.updates', (payload) => {
      this.updateBlocks(payload);
      this.emit('pagekit.editor.updates', payload);
    });

    this.messenger.registerFallbackHandler((data: any) => {
      const { type, payload } = data;
      this.emit(type, payload);
    });
  }

  getBlock(blockId: string): Block | undefined {
    return this.blocks.get(blockId);
  }

  private updateBlocks(updates: WindowMessages['pagekit.editor.updates']): void {
    for (const [blockId, block] of Object.entries(updates.blocks)) {
      this.blocks.set(blockId, block);
    }

    for (const blockId of updates.changes.removed) {
      this.blocks.delete(blockId);
    }
  }

  private injectThinScrollbarStyles(): void {
    if (document.getElementById('pagekit-thin-scrollbar')) {
      return;
    }

    const style = document.createElement('style');
    style.id = 'pagekit-thin-scrollbar';
    style.textContent = `
      html, body, * {
        scrollbar-width: thin;
        scrollbar-color: rgba(0, 0, 0, 0.25) transparent;
      }
      ::-webkit-scrollbar {
        width: 6px;
        height: 6px;
      }
      ::-webkit-scrollbar-track {
        background: transparent;
      }
      ::-webkit-scrollbar-thumb {
        background: rgba(0, 0, 0, 0.25);
        border-radius: 3px;
      }
      ::-webkit-scrollbar-thumb:hover {
        background: rgba(0, 0, 0, 0.4);
      }
      [data-edit][contenteditable]:empty::before {
        content: attr(data-placeholder);
        opacity: 0.45;
        pointer-events: none;
      }
    `;
    (document.head || document.documentElement).appendChild(style);
  }

  private sendPageData() {
    const pageDataElement = document.getElementById('page-data');

    if (!pageDataElement) {
      return;
    }

    try {
      const pageData = JSON.parse(pageDataElement.textContent || '{}');
      this.blocks.clear();

      for (const [blockId, block] of Object.entries(pageData.content.blocks || {}) as [string, Block][]) {
        this.blocks.set(blockId, block);
      }

      this.messenger.send('pagekit.preview.page-data', { pageData });
    } catch (error) {
      console.error('Failed to parse page data:', error);
    }
  }
}
