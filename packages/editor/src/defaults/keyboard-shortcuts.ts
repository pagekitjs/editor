import type { UIManager } from '../managers/ui';
import type { UiRenderFunctionContext } from '../types/ui';

const handleUndo = ({ editor }: UiRenderFunctionContext) => {
  if (editor.engine?.canUndo()) {
    editor.engine.undo();
  }
};

const handleRedo = ({ editor }: UiRenderFunctionContext) => {
  if (editor.engine?.canRedo()) {
    editor.engine.redo();
  }
};

const handleSave = ({ editor }: UiRenderFunctionContext) => {
  editor.save();
};

const handleToggleInspector = ({ editor }: UiRenderFunctionContext) => {
  editor.inspector.toggle();
};

const handleEscape = ({ editor }: UiRenderFunctionContext) => {
  if (editor.ui.state.selectedBlockId) {
    editor.ui.clearSelectedBlock();
  }
};

export function registerDefaultKeyboardShortcuts(ui: UIManager) {
  // Save (always prevent browser Save Page dialog, even while typing in an input)
  ui.registerKeyboardShortcut({
    key: 'mod+s',
    description: 'Save',
    allowInInput: true,
    handler: handleSave,
  });

  // Undo (Ctrl+Z on Windows/Linux, Cmd+Z on macOS)
  ui.registerKeyboardShortcut({
    key: 'mod+z',
    description: 'Undo',
    handler: handleUndo,
  });

  // Redo (Ctrl+Shift+Z / Cmd+Shift+Z and Ctrl+Y)
  ui.registerKeyboardShortcut({
    key: 'mod+shift+z',
    description: 'Redo',
    handler: handleRedo,
  });

  ui.registerKeyboardShortcut({
    key: 'ctrl+y',
    description: 'Redo',
    handler: handleRedo,
  });

  // Activate / Deactivate Inspector (ignored while typing)
  ui.registerKeyboardShortcut({
    key: 'i',
    description: 'Toggle inspector',
    handler: handleToggleInspector,
  });

  // Toggle sidebar panel
  ui.registerKeyboardShortcut({
    key: 'mod+b',
    description: 'Toggle sidebar',
    handler: ({ editor }) => editor.ui.toggleSidebar(),
  });

  // Close properties panel / deselect active block
  ui.registerKeyboardShortcut({
    key: 'escape',
    description: 'Close properties panel',
    handler: handleEscape,
  });
}
