export interface KeyEventLike {
  key: string;
  code?: string;
  ctrlKey: boolean;
  metaKey: boolean;
  shiftKey: boolean;
  altKey: boolean;
}

const MODIFIER_ORDER = ['mod', 'ctrl', 'meta', 'alt', 'shift'] as const;

export function isMacPlatform(): boolean {
  if (typeof navigator === 'undefined') return false;
  const platform =
    (navigator as Navigator & { userAgentData?: { platform?: string } }).userAgentData?.platform ||
    navigator.platform ||
    '';
  return /mac|iphone|ipad|ipod/i.test(platform);
}

/**
 * Normalize a shortcut string like "Ctrl+Shift+Z" or "mod+s" into canonical lowercase form.
 */
export function normalizeShortcut(shortcut: string): string {
  const parts = shortcut
    .toLowerCase()
    .split('+')
    .map((p) => p.trim())
    .filter(Boolean);

  const modifiers = new Set<string>();
  let mainKey = '';

  for (const part of parts) {
    if (part === 'control') {
      modifiers.add('ctrl');
    } else if (part === 'cmd' || part === 'command') {
      modifiers.add('meta');
    } else if (part === 'option') {
      modifiers.add('alt');
    } else if (part === 'esc') {
      mainKey = 'escape';
    } else if ((MODIFIER_ORDER as readonly string[]).includes(part)) {
      modifiers.add(part);
    } else {
      mainKey = part;
    }
  }

  const orderedMods = MODIFIER_ORDER.filter((m) => modifiers.has(m));
  return [...orderedMods, mainKey].filter(Boolean).join('+');
}

/**
 * Resolve a physical key from KeyboardEvent.code (reliable across Alt/Option & non-US layouts),
 * falling back to event.key.
 */
export function extractMainKey(event: KeyEventLike): string {
  const code = event.code || '';
  if (code.startsWith('Key') && code.length === 4) {
    return code.slice(3).toLowerCase();
  }
  if (code.startsWith('Digit') && code.length === 6) {
    return code.slice(5);
  }
  const key = (event.key || '').toLowerCase();
  if (key === ' ') return 'space';
  if (key === 'esc') return 'escape';
  if (['control', 'meta', 'shift', 'alt'].includes(key)) return '';
  return key;
}

/**
 * Return candidate shortcut strings for a keyboard event:
 * both the literal combo (e.g. "ctrl+z" or "meta+z") and the platform-agnostic "mod+z" form.
 */
export function eventToShortcutCandidates(event: KeyEventLike, isMac = isMacPlatform()): string[] {
  const mainKey = extractMainKey(event);
  if (!mainKey) return [];

  const literalMods: string[] = [];
  if (event.ctrlKey) literalMods.push('ctrl');
  if (event.metaKey) literalMods.push('meta');
  if (event.altKey) literalMods.push('alt');
  if (event.shiftKey) literalMods.push('shift');

  const literal = [...literalMods, mainKey].join('+');
  const candidates = [literal];

  const hasMod = isMac ? event.metaKey && !event.ctrlKey : event.ctrlKey && !event.metaKey;
  if (hasMod) {
    const modParts = ['mod'];
    if (event.altKey) modParts.push('alt');
    if (event.shiftKey) modParts.push('shift');
    modParts.push(mainKey);
    const modCombo = modParts.join('+');
    if (modCombo !== literal) {
      candidates.unshift(modCombo);
    }
  }

  return candidates;
}

/**
 * Returns true if the target element is an editable text input, textarea, select, or contentEditable.
 */
export function isTypingTarget(target: EventTarget | null): boolean {
  if (!target || !(target instanceof Element)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') {
    if (tag === 'INPUT') {
      const type = (target as HTMLInputElement).type?.toLowerCase();
      if (['button', 'submit', 'reset', 'checkbox', 'radio', 'range', 'color'].includes(type)) {
        return false;
      }
    }
    return true;
  }
  if ((target as HTMLElement).isContentEditable) {
    return true;
  }
  return Boolean(target.closest('[contenteditable="true"], [contenteditable=""]'));
}

/**
 * Format a shortcut for display inside a tooltip <kbd> badge.
 * e.g. "mod+shift+z" -> "⌘⇧Z" (macOS) or "Ctrl+Shift+Z" (Windows/Linux)
 */
export function formatShortcut(shortcut: string, isMac = isMacPlatform()): string {
  const normalized = normalizeShortcut(shortcut);
  if (!normalized) return '';

  const parts = normalized.split('+');
  const formatted = parts.map((part) => {
    switch (part) {
      case 'mod':
        return isMac ? '⌘' : 'Ctrl';
      case 'meta':
        return isMac ? '⌘' : 'Meta';
      case 'ctrl':
        return isMac ? '⌃' : 'Ctrl';
      case 'alt':
        return isMac ? '⌥' : 'Alt';
      case 'shift':
        return isMac ? '⇧' : 'Shift';
      case 'escape':
        return 'Esc';
      case 'space':
        return 'Space';
      default:
        return part.length === 1 ? part.toUpperCase() : part.charAt(0).toUpperCase() + part.slice(1);
    }
  });

  return isMac ? formatted.join('') : formatted.join('+');
}
