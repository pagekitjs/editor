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

    const menuEl = container.querySelector('[data-context-menu-overlay]') as HTMLElement | null;
    expect(menuEl).toBeTruthy();
    expect(menuEl!.style.position).toBe('fixed');
    expect(menuEl!.style.left).toBe('140px');
    expect(menuEl!.style.top).toBe('110px');

    container.remove();
  });
});
