// @vitest-environment jsdom
import { describe, expect, it, vi } from 'vitest';
import { nextTick } from 'vue';
import { ComposeEditor } from '../src/editor';
import type { BlockSchema, Page } from '@pagekitjs/types';

class ResizeObserverStub {
  observe(): void {}
  unobserve(): void {}
  disconnect(): void {}
}
vi.stubGlobal('ResizeObserver', ResizeObserverStub);

const testPage: Page = {
  blocks: {
    'block-1': {
      id: 'block-1',
      type: 'text',
      properties: { content: 'Hello' },
      children: [],
    },
  },
  regions: [{ name: 'main', blocks: ['block-1'] }],
};

const testSchemas: BlockSchema[] = [{ type: 'text', properties: [{ type: 'text', id: 'content', label: 'Content' }] }];

describe('ContextMenuManager & ContextMenuOverlay', () => {
  it('opens and renders ContextMenuOverlay when pagekit.context-menu.request is received', async () => {
    const container = document.createElement('div');
    document.body.appendChild(container);

    const editor = new ComposeEditor({
      initialPage: structuredClone(testPage),
      blockSchemas: testSchemas,
    });
    editor.mount(container);
    await nextTick();

    const iframe = container.querySelector('iframe') as HTMLIFrameElement;
    expect(iframe).toBeTruthy();

    const mockRect = {
      left: 100,
      top: 50,
      width: 800,
      height: 600,
      right: 900,
      bottom: 650,
      x: 100,
      y: 50,
      toJSON: () => ({}),
    } as DOMRect;
    if (iframe.parentElement) {
      iframe.parentElement.getBoundingClientRect = () => mockRect;
    }

    editor.preview._registerFrame(iframe);
    editor.inspector.setIframeRect(mockRect);

    // Simulate iframe ready
    window.dispatchEvent(new MessageEvent('message', { data: { type: 'pagekit.preview.ready', payload: {} } }));

    // Simulate right-click request from preview iframe
    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          type: 'pagekit.context-menu.request',
          payload: { blockId: 'block-1', blockType: 'text', position: { x: 40, y: 60 } },
        },
      })
    );

    await nextTick();

    expect(editor.contextMenu.state.isOpen).toBe(true);
    expect(editor.contextMenu.state.items.length).toBeGreaterThan(0);
    // "Select" item should no longer be present
    expect(editor.contextMenu.state.items.find((item) => item.id === 'select')).toBeUndefined();
    // Paste After should be hidden before anything is copied
    expect(editor.contextMenu.state.items.find((item) => item.id === 'paste-after')).toBeUndefined();
    // Right-clicking should not auto-select the block
    expect(editor.ui.state.selectedBlockId).toBeNull();

    // Register a custom provider verifying order & hidden
    editor.contextMenu.registerProvider({
      id: 'test-order-provider',
      getItems: () => [
        { id: 'first-custom', label: 'First', order: -10 },
        { id: 'hidden-custom', label: 'Hidden', order: -20, hidden: true },
      ],
    });

    // Copy via context menu, then reopen and verify Paste After is visible/enabled and ordering works
    editor.contextMenu.selectItem('copy');
    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          type: 'pagekit.context-menu.request',
          payload: { blockId: 'block-1', blockType: 'text', position: { x: 40, y: 60 } },
        },
      })
    );
    await nextTick();

    expect(editor.contextMenu.state.items[0].id).toBe('first-custom');
    expect(editor.contextMenu.state.items.find((item) => item.id === 'hidden-custom')).toBeUndefined();

    const pasteItem = editor.contextMenu.state.items.find((item) => item.id === 'paste-after');
    expect(pasteItem).toBeTruthy();
    expect(pasteItem!.disabled).toBe(false);
    expect(pasteItem!.icon).toBeTruthy();

    editor.contextMenu.selectItem('paste-after');
    expect(Object.keys(editor.engine.getPage().blocks).length).toBe(2);
    expect(editor.contextMenu.state.isOpen).toBe(false);

    // Reopen again to verify overlay positioning
    window.dispatchEvent(
      new MessageEvent('message', {
        data: {
          type: 'pagekit.context-menu.request',
          payload: { blockId: 'block-1', blockType: 'text', position: { x: 40, y: 60 } },
        },
      })
    );
    await nextTick();

    const reopenedMenuEl = container.querySelector('[data-context-menu-overlay]') as HTMLElement | null;
    expect(reopenedMenuEl).toBeTruthy();
    expect(reopenedMenuEl!.style.position).toBe('fixed');
    expect(reopenedMenuEl!.style.left).toBe('140px');
    expect(reopenedMenuEl!.style.top).toBe('110px');

    container.remove();
  });
});
