import { describe, it, expect, vi } from 'vitest';
import { UIManager } from '../src/managers/ui';
import { EventBus } from '@pagekitjs/event-bus';
import { registerDefaultKeyboardShortcuts } from '../src/defaults/keyboard-shortcuts';

describe('UIManager keyboard shortcuts & theme/dirty state', () => {
  it('registers and dispatches Save, Undo, Redo, and Inspector shortcuts', () => {
    const events = new EventBus();
    const ui = new UIManager(events);
    registerDefaultKeyboardShortcuts(ui);

    const mockEditor: any = {
      save: vi.fn(),
      engine: {
        canUndo: () => true,
        canRedo: () => true,
        undo: vi.fn(),
        redo: vi.fn(),
      },
      inspector: {
        toggle: vi.fn(),
      },
      ui,
    };

    // Save works even when inInput is true
    const handledSave = ui.handleKeyboardEvent(
      { key: 's', code: 'KeyS', ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
      mockEditor,
      { inInput: true }
    );
    expect(handledSave).toBe(true);
    expect(mockEditor.save).toHaveBeenCalledTimes(1);

    // Inspector 'i' works outside inputs, ignored inside inputs
    expect(
      ui.handleKeyboardEvent(
        { key: 'i', code: 'KeyI', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false },
        mockEditor,
        { inInput: true }
      )
    ).toBe(false);
    expect(mockEditor.inspector.toggle).not.toHaveBeenCalled();

    expect(
      ui.handleKeyboardEvent(
        { key: 'i', code: 'KeyI', ctrlKey: false, metaKey: false, shiftKey: false, altKey: false },
        mockEditor,
        { inInput: false }
      )
    ).toBe(true);
    expect(mockEditor.inspector.toggle).toHaveBeenCalledTimes(1);

    // Undo / Redo outside inputs
    expect(
      ui.handleKeyboardEvent(
        { key: 'z', code: 'KeyZ', ctrlKey: true, metaKey: false, shiftKey: false, altKey: false },
        mockEditor,
        { inInput: false }
      )
    ).toBe(true);
    expect(mockEditor.engine.undo).toHaveBeenCalledTimes(1);

    expect(
      ui.handleKeyboardEvent(
        { key: 'Z', code: 'KeyZ', ctrlKey: true, metaKey: false, shiftKey: true, altKey: false },
        mockEditor,
        { inInput: false }
      )
    ).toBe(true);
    expect(mockEditor.engine.redo).toHaveBeenCalledTimes(1);
  });

  it('tracks theme and dirty state', () => {
    const events = new EventBus();
    const ui = new UIManager(events);

    expect(ui.state.theme).toBe('light');
    ui.setTheme('dark');
    expect(ui.state.theme).toBe('dark');

    expect(ui.state.isDirty).toBe(false);
    ui.setDirty(true);
    expect(ui.state.isDirty).toBe(true);
  });
});
