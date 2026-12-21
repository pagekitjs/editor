import { createIframeMessenger, type TypedMessage, type WindowMessenger } from '@pagekitjs/messenger';
import type { WindowMessages } from '@pagekitjs/types';

export interface PreviewState {
  previewUrl: string;
  previewFrame: HTMLIFrameElement | null;
  isIframeReady: boolean;
  messageQueue: TypedMessage[];
}

export class PreviewManager {
  public readonly state: PreviewState;
  private messenger: WindowMessenger<WindowMessages> | null = null;
  private readyCallbacks: Array<() => void> = [];
  private documentReadyCallbacks: Array<() => void> = [];
  private messageListeners = new Map<keyof WindowMessages, Set<(data: any, event: MessageEvent) => void>>();
  private activeUnsubscribers: Array<() => void> = [];

  constructor() {
    this.state = reactive({
      previewUrl: 'about:blank',
      previewFrame: null,
      isIframeReady: false,
      messageQueue: [],
    });
  }

  loadUrl(url: string): void {
    this.state.previewUrl = url;
  }

  loadFromHtml(html: string): void {
    const blob = new Blob([html], { type: 'text/html' });
    const url = URL.createObjectURL(blob);
    this.state.previewUrl = url;

    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  reload(): void {
    if (this.state.previewFrame) {
      this.state.previewFrame.contentWindow?.location.reload();
    }
  }

  getFrame(): HTMLIFrameElement | null {
    return this.state.previewFrame;
  }

  _registerFrame(frame: HTMLIFrameElement): void {
    this.state.previewFrame = frame;
    this.state.isIframeReady = false;

    // Clean up previous messenger bindings
    this.activeUnsubscribers.forEach((unsub) => unsub());
    this.activeUnsubscribers = [];

    this.messenger = createIframeMessenger(frame);

    // Re-attach all registered message listeners to the new messenger
    this.messageListeners.forEach((handlers, type) => {
      handlers.forEach((handler) => {
        const unsub = this.messenger!.listen(type, handler);
        this.activeUnsubscribers.push(unsub);
      });
    });

    const unsubReady = this.messenger.listen('pagekit.preview.ready', () => {
      this.state.isIframeReady = true;
      this.runReadyCallbacks();
      this.runDocumentReadyCallbacks();
      this.flushMessageQueue();
    });
    this.activeUnsubscribers.push(unsubReady);
  }

  sendMessage<T extends keyof WindowMessages>(type: T, payload?: WindowMessages[T]) {
    if (this.state.isIframeReady && this.messenger) {
      this.messenger.send(type, payload);
    } else {
      this.state.messageQueue.push({ type, payload });
    }
  }

  onMessage<T extends keyof WindowMessages>(type: T, handler: (data: WindowMessages[T], event: MessageEvent) => void) {
    if (!this.messageListeners.has(type)) {
      this.messageListeners.set(type, new Set());
    }
    this.messageListeners.get(type)!.add(handler);

    let unsubMessenger: (() => void) | null = null;
    if (this.messenger) {
      unsubMessenger = this.messenger.listen(type, handler);
      this.activeUnsubscribers.push(unsubMessenger);
    }

    return () => {
      this.messageListeners.get(type)?.delete(handler);
      unsubMessenger?.();
    };
  }

  onReady(fn: () => void) {
    this.readyCallbacks.push(fn);
  }

  onDocumentReady(fn: () => void) {
    this.documentReadyCallbacks.push(fn);
  }

  runReadyCallbacks() {
    this.readyCallbacks.forEach((cb) => cb.call(this));
    this.readyCallbacks = [];
  }

  runDocumentReadyCallbacks() {
    this.documentReadyCallbacks.forEach((cb) => cb.call(this));
  }

  private flushMessageQueue(): void {
    if (this.state.isIframeReady && this.messenger && this.state.previewFrame?.contentWindow) {
      while (this.state.messageQueue.length > 0) {
        const message = this.state.messageQueue.shift()!;
        this.messenger.send(message.type as keyof WindowMessages, message.payload);
      }
    }
  }
}
