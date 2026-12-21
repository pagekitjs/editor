import type { WindowMessages } from '@pagekitjs/types';
import type { WindowMessenger } from '@pagekitjs/messenger';

interface ShortcutDescriptor {
  key: string;
  allowInInput?: boolean;
}

function isMac(): boolean {
  if (typeof navigator === 'undefined') return false;
  return /mac|iphone|ipad|ipod/i.test(navigator.platform || '');
}

function isEditableTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if ((target as HTMLElement).isContentEditable) return true;
  return Boolean(target.closest('[contenteditable="true"], [contenteditable=""]'));
}

function extractKey(event: KeyboardEvent): string {
  const code = event.code || '';
  if (code.startsWith('Key') && code.length === 4) return code.slice(3).toLowerCase();
  if (code.startsWith('Digit') && code.length === 6) return code.slice(5);
  const key = (event.key || '').toLowerCase();
  if (key === ' ') return 'space';
  if (key === 'esc') return 'escape';
  if (['control', 'meta', 'shift', 'alt'].includes(key)) return '';
  return key;
}

function getCandidates(event: KeyboardEvent): string[] {
  const mainKey = extractKey(event);
  if (!mainKey) return [];

  const literalMods: string[] = [];
  if (event.ctrlKey) literalMods.push('ctrl');
  if (event.metaKey) literalMods.push('meta');
  if (event.altKey) literalMods.push('alt');
  if (event.shiftKey) literalMods.push('shift');
  const literal = [...literalMods, mainKey].join('+');

  const candidates = [literal];
  const mac = isMac();
  const hasMod = mac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
  if (hasMod) {
    const modParts = ['mod'];
    if (event.altKey) modParts.push('alt');
    if (event.shiftKey) modParts.push('shift');
    modParts.push(mainKey);
    const modCombo = modParts.join('+');
    if (modCombo !== literal) candidates.unshift(modCombo);
  }
  return candidates;
}

export class KeyboardForwarder {
  private messenger: WindowMessenger<WindowMessages>;
  private shortcuts = new Map<string, ShortcutDescriptor>();
  private boundKeydown: (e: KeyboardEvent) => void;

  constructor(messenger: WindowMessenger<WindowMessages>) {
    this.messenger = messenger;
    this.boundKeydown = this.handleKeydown.bind(this);
    document.addEventListener('keydown', this.boundKeydown, { capture: true });

    this.messenger.listen('pagekit.editor.shortcuts', ({ shortcuts }) => {
      this.shortcuts.clear();
      for (const s of shortcuts) {
        this.shortcuts.set(s.key, s);
      }
    });
  }

  private handleKeydown(event: KeyboardEvent): void {
    const candidates = getCandidates(event);
    if (candidates.length === 0) return;

    const inInput = isEditableTarget(event.target);

    for (const candidate of candidates) {
      const match = this.shortcuts.get(candidate);
      if (!match) continue;
      if (inInput && !match.allowInInput) continue;

      event.preventDefault();
      event.stopPropagation();

      this.messenger.send('pagekit.preview.keydown', {
        key: event.key,
        code: event.code,
        ctrlKey: event.ctrlKey,
        metaKey: event.metaKey,
        shiftKey: event.shiftKey,
        altKey: event.altKey,
        inInput,
      });
      return;
    }
  }

  destroy(): void {
    document.removeEventListener('keydown', this.boundKeydown, { capture: true });
  }
}
