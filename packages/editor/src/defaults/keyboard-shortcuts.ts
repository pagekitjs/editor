import { getRegionId } from '@pagekitjs/core';
import type { Page } from '@pagekitjs/types';
import type { UIManager } from '../managers/ui';
import type { UiRenderFunctionContext } from '../types/ui';
import { deserializeClipboardBlock, serializeClipboardBlock } from '../composables/clipboard';

const CLIPBOARD_STORAGE_KEY = 'pagekit:clipboard:v1';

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
  if (editor.directEdit.isEditing()) {
    editor.directEdit.cancelEdit();
    return;
  }

  if (editor.ui.state.selectedBlockId) {
    editor.ui.clearSelectedBlock();
  }
};

function flattenBlockOrder(page: Page): string[] {
  const ordered: string[] = [];

  const visit = (blockId: string) => {
    const block = page.blocks[blockId];
    if (!block) return;
    ordered.push(blockId);
    for (const childId of block.children || []) {
      visit(childId);
    }
  };

  for (const region of page.regions || []) {
    for (const blockId of region.blocks || []) {
      visit(blockId);
    }
  }

  return ordered;
}

const handleDuplicate = ({ editor }: UiRenderFunctionContext) => {
  const blockId = editor.ui.state.selectedBlockId;
  if (!blockId) return;

  const block = editor.engine.getBlockById(blockId);
  if (!block || block.static || block.locked) return;

  const newBlockId = editor.engine.duplicateBlock(blockId);
  if (newBlockId) {
    editor.ui.setSelectedBlock(newBlockId);
  }
};

const handleDelete = ({ editor }: UiRenderFunctionContext) => {
  const blockId = editor.ui.state.selectedBlockId;
  if (!blockId) return;

  const block = editor.engine.getBlockById(blockId);
  if (!block || block.static || block.locked) return;

  editor.engine.removeBlock(blockId);
};

const moveSelectedBlock = ({ editor }: UiRenderFunctionContext, direction: -1 | 1) => {
  const blockId = editor.ui.state.selectedBlockId;
  if (!blockId) return;

  const block = editor.engine.getBlockById(blockId);
  if (!block || block.static || block.locked) return;

  if (block.parentId) {
    const parent = editor.engine.getBlockById(block.parentId);
    if (!parent) return;

    const currentIndex = parent.children.indexOf(blockId);
    const targetIndex = currentIndex + direction;
    if (targetIndex < 0 || targetIndex >= parent.children.length) return;

    editor.engine.moveBlock(blockId, { targetParentId: block.parentId, targetIndex });
    return;
  }

  const page = editor.engine.getPage();
  const region = page.regions.find((r) => r.blocks.includes(blockId));
  if (!region) return;

  const currentIndex = region.blocks.indexOf(blockId);
  const targetIndex = currentIndex + direction;
  if (targetIndex < 0 || targetIndex >= region.blocks.length) return;

  editor.engine.moveBlock(blockId, { targetRegionId: getRegionId(region), targetIndex });
};

const navigateSelectedBlock = ({ editor }: UiRenderFunctionContext, direction: -1 | 1) => {
  const order = flattenBlockOrder(editor.engine.getPage());
  if (order.length === 0) return;

  const currentId = editor.ui.state.selectedBlockId;
  if (!currentId) {
    editor.ui.setSelectedBlock(direction === 1 ? order[0] : order[order.length - 1]);
    return;
  }

  const currentIndex = order.indexOf(currentId);
  if (currentIndex === -1) return;

  const nextIndex = Math.max(0, Math.min(order.length - 1, currentIndex + direction));
  if (nextIndex !== currentIndex) {
    editor.ui.setSelectedBlock(order[nextIndex]);
  }
};

const handleCopy = ({ editor }: UiRenderFunctionContext) => {
  const blockId = editor.ui.state.selectedBlockId;
  if (!blockId) return;

  try {
    const structure = editor.engine.exportBlockAsNestedStructure(blockId);
    editor.ui.copyBlock(structure);
    if (typeof window !== 'undefined' && window.localStorage) {
      window.localStorage.setItem(CLIPBOARD_STORAGE_KEY, serializeClipboardBlock(structure));
    }
  } catch (error) {
    console.error('Failed to copy block:', error);
  }
};

const handlePaste = ({ editor }: UiRenderFunctionContext) => {
  const targetBlockId = editor.ui.state.selectedBlockId;
  if (!targetBlockId) return;

  let copied = editor.ui.getCopiedBlock();
  if (!copied && typeof window !== 'undefined' && window.localStorage) {
    copied = deserializeClipboardBlock(window.localStorage.getItem(CLIPBOARD_STORAGE_KEY));
    if (copied) {
      editor.ui.state.clipboard.copiedBlock = copied;
    }
  }

  if (!copied) return;

  const targetBlock = editor.engine.getBlockById(targetBlockId);
  if (!targetBlock) return;

  if (targetBlock.parentId) {
    const parent = editor.engine.getBlockById(targetBlock.parentId);
    if (!parent || parent.static || parent.locked) return;
    if (!editor.engine.getBlocksManager().canBeChild(copied.type, parent.type)) return;

    const index = parent.children.indexOf(targetBlockId) + 1;
    editor.engine.pasteBlock(copied, { parentId: targetBlock.parentId, index });
  } else {
    const page = editor.engine.getPage();
    const region = page.regions.find((r) => r.blocks.includes(targetBlockId));
    if (!region) return;

    const index = region.blocks.indexOf(targetBlockId) + 1;
    editor.engine.pasteBlock(copied, { regionId: getRegionId(region), index });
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

  // Duplicate selected block
  ui.registerKeyboardShortcut({
    key: 'mod+d',
    description: 'Duplicate selected block',
    handler: handleDuplicate,
  });

  // Copy / Paste selected block (persisted across pages/tabs)
  ui.registerKeyboardShortcut({
    key: 'mod+c',
    description: 'Copy selected block',
    handler: handleCopy,
  });

  ui.registerKeyboardShortcut({
    key: 'mod+v',
    description: 'Paste block after selection',
    handler: handlePaste,
  });

  // Delete selected block
  ui.registerKeyboardShortcut({
    key: 'delete',
    description: 'Delete selected block',
    handler: handleDelete,
  });

  ui.registerKeyboardShortcut({
    key: 'backspace',
    description: 'Delete selected block',
    handler: handleDelete,
  });

  // Move selected block up / down among siblings
  ui.registerKeyboardShortcut({
    key: 'alt+arrowup',
    description: 'Move block up',
    handler: (ctx) => moveSelectedBlock(ctx, -1),
  });

  ui.registerKeyboardShortcut({
    key: 'alt+arrowdown',
    description: 'Move block down',
    handler: (ctx) => moveSelectedBlock(ctx, 1),
  });

  // Navigate between blocks in tree order
  ui.registerKeyboardShortcut({
    key: 'arrowup',
    description: 'Select previous block',
    handler: (ctx) => navigateSelectedBlock(ctx, -1),
  });

  ui.registerKeyboardShortcut({
    key: 'arrowdown',
    description: 'Select next block',
    handler: (ctx) => navigateSelectedBlock(ctx, 1),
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

  // Close properties panel / deselect active block / cancel direct edit
  ui.registerKeyboardShortcut({
    key: 'escape',
    description: 'Close properties panel',
    handler: handleEscape,
  });
}
