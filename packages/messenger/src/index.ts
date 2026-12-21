export interface TypedMessage<T = any> {
  type: string;
  payload: T | undefined;
}

export class WindowMessenger<Messages extends Record<string, any>> {
  private handlers = new Map<keyof Messages, Function[]>();
  private targetWindow: Window;
  private targetOrigin: string;
  private fallbackHandler?: (data: any, event: MessageEvent) => void;
  private boundHandleMessage: (event: MessageEvent) => void;

  constructor(targetWindow: Window, targetOrigin: string = '*') {
    this.targetWindow = targetWindow;
    this.targetOrigin = targetOrigin;
    this.boundHandleMessage = this.handleMessage.bind(this);

    window.addEventListener('message', this.boundHandleMessage);
  }

  private handleMessage(event: MessageEvent) {
    if (event.source && event.source !== this.targetWindow) {
      return;
    }

    const message = event.data as TypedMessage | null | undefined;

    if (!message || typeof message !== 'object' || !message.type) {
      return;
    }

    const handlers = this.handlers.get(message.type);

    if (handlers) {
      handlers.forEach((handler) => handler(message.payload, event));
    } else if (this.fallbackHandler) {
      this.fallbackHandler(event.data, event);
    }
  }

  send<K extends keyof Messages>(type: K, payload?: Messages[K]): void {
    const message: TypedMessage<Messages[K]> = { type: type as string, payload };

    try {
      this.targetWindow.postMessage(message, this.targetOrigin);
    } catch (error) {
      if (error instanceof DOMException && error.name === 'DataCloneError') {
        const plainPayload = payload === undefined ? undefined : JSON.parse(JSON.stringify(payload));
        this.targetWindow.postMessage({ type: type as string, payload: plainPayload }, this.targetOrigin);
      } else {
        throw error;
      }
    }
  }

  destroy(): void {
    window.removeEventListener('message', this.boundHandleMessage);
    this.handlers.clear();
    this.fallbackHandler = undefined;
  }

  listen<K extends keyof Messages>(type: K, handler: (data: Messages[K], event: MessageEvent) => void): () => void {
    if (!this.handlers.has(type)) {
      this.handlers.set(type, []);
    }

    this.handlers.get(type)!.push(handler);

    return () => {
      const handlers = this.handlers.get(type);
      if (handlers) {
        const index = handlers.indexOf(handler);
        if (index > -1) {
          handlers.splice(index, 1);
        }
      }
    };
  }

  registerFallbackHandler(handler: (data: any, event: MessageEvent) => void) {
    this.fallbackHandler = handler;
  }
}

export function createIframeMessenger<T extends Record<string, any>>(iframe: HTMLIFrameElement, targetOrigin = '*') {
  return new WindowMessenger<T>(iframe.contentWindow!, targetOrigin);
}

export function createParentMessenger<T extends Record<string, any>>(targetOrigin = '*') {
  if (window.parent === window) {
    throw new Error('Not inside an iframe');
  }
  return new WindowMessenger<T>(window.parent, targetOrigin);
}
