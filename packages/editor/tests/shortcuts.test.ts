import { describe, it, expect } from 'vitest';
import { normalizeShortcut, extractMainKey, eventToShortcutCandidates, formatShortcut } from '../src/utils/shortcuts';

describe('shortcuts utils', () => {
  it('normalizes modifier order and casing', () => {
    expect(normalizeShortcut('Shift+Ctrl+Z')).toBe('ctrl+shift+z');
    expect(normalizeShortcut('Command+S')).toBe('meta+s');
    expect(normalizeShortcut('Option+I')).toBe('alt+i');
    expect(normalizeShortcut('MOD + Shift + Z')).toBe('mod+shift+z');
    expect(normalizeShortcut('Esc')).toBe('escape');
  });

  it('extracts physical key from event.code reliably', () => {
    expect(
      extractMainKey({ key: 'ˆ', code: 'KeyI', ctrlKey: false, metaKey: false, shiftKey: false, altKey: true })
    ).toBe('i');
    expect(
      extractMainKey({ key: 'Escape', code: 'Escape', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false })
    ).toBe('escape');
  });

  it('produces mod+ and literal candidates for macOS and Windows/Linux', () => {
    const winCtrlS = { key: 's', code: 'KeyS', ctrlKey: true, metaKey: false, shiftKey: false, altKey: false };
    expect(eventToShortcutCandidates(winCtrlS, false)).toEqual(['mod+s', 'ctrl+s']);
    expect(eventToShortcutCandidates(winCtrlS, true)).toEqual(['ctrl+s']);

    const macCmdShiftZ = { key: 'Z', code: 'KeyZ', ctrlKey: false, metaKey: true, shiftKey: true, altKey: false };
    expect(eventToShortcutCandidates(macCmdShiftZ, true)).toEqual(['mod+shift+z', 'meta+shift+z']);
  });

  it('formats shortcuts cleanly for tooltips', () => {
    expect(formatShortcut('mod+s', false)).toBe('Ctrl+S');
    expect(formatShortcut('mod+s', true)).toBe('⌘S');
    expect(formatShortcut('mod+shift+z', false)).toBe('Ctrl+Shift+Z');
    expect(formatShortcut('mod+shift+z', true)).toBe('⌘⇧Z');
    expect(formatShortcut('i', false)).toBe('I');
    expect(formatShortcut('escape', false)).toBe('Esc');
  });
});
