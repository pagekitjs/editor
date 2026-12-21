// @vitest-environment jsdom

import { describe, it, expect, vi, beforeEach } from 'vitest';
import { WindowMessenger } from '../src/index';

describe('WindowMessenger', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('falls back to JSON cloning when postMessage throws DataCloneError (e.g. Proxy payload)', () => {
    const postMessage = vi.fn((data: any) => {
      if (data.payload && data.payload.__throwClone) {
        throw new DOMException('Could not be cloned', 'DataCloneError');
      }
    });

    const target = { postMessage } as unknown as Window;
    const messenger = new WindowMessenger<{ test: any }>(target, '*');

    const proxyPayload = {
      name: 'hello',
      toJSON() {
        return { name: 'hello' };
      },
      __throwClone: true,
    };

    messenger.send('test', proxyPayload);

    expect(postMessage).toHaveBeenCalledTimes(2);
    expect(postMessage.mock.calls[1][0]).toEqual({
      type: 'test',
      payload: { name: 'hello' },
    });

    messenger.destroy();
  });

  it('ignores null or malformed message events and removes listeners on destroy()', () => {
    const target = { postMessage: vi.fn() } as unknown as Window;
    const messenger = new WindowMessenger<{ ping: { ok: boolean } }>(target, '*');
    const handler = vi.fn();

    messenger.listen('ping', handler);

    window.dispatchEvent(new MessageEvent('message', { data: null, source: target }));
    window.dispatchEvent(new MessageEvent('message', { data: 'string', source: target }));
    window.dispatchEvent(new MessageEvent('message', { data: { noType: true }, source: target }));
    expect(handler).not.toHaveBeenCalled();

    window.dispatchEvent(
      new MessageEvent('message', { data: { type: 'ping', payload: { ok: true } }, source: target })
    );
    expect(handler).toHaveBeenCalledWith({ ok: true }, expect.any(MessageEvent));

    messenger.destroy();
    handler.mockClear();

    window.dispatchEvent(
      new MessageEvent('message', { data: { type: 'ping', payload: { ok: true } }, source: target })
    );
    expect(handler).not.toHaveBeenCalled();
  });
});
