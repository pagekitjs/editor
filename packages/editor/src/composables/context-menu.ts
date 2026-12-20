import type { ContextMenuProvider, ContextMenuContext } from '@pagekitjs/types';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';

export function useContextMenu() {
  const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL);

  if (!editor) {
    throw new Error('useContextMenu must be used within a component that has access to ComposeEditor');
  }

  const isOpen = computed(() => editor.contextMenu.state.isOpen);
  const position = computed(() => editor.contextMenu.state.position);
  const items = computed(() => editor.contextMenu.state.items);
  const blockId = computed(() => editor.contextMenu.state.blockId);
  const blockType = computed(() => editor.contextMenu.state.blockType);

  return {
    state: editor.contextMenu.state,
    isOpen,
    position,
    items,
    blockId,
    blockType,

    // Provider registration
    registerProvider: (provider: ContextMenuProvider) => editor.contextMenu.registerProvider(provider),
    unregisterProvider: (providerId: string) => editor.contextMenu.unregisterProvider(providerId),

    // Control methods
    open: (position: { x: number; y: number }, context: ContextMenuContext) =>
      editor.contextMenu.open(position, context),
    close: () => editor.contextMenu.close(),
    selectItem: (itemId: string) => editor.contextMenu.selectItem(itemId),
  };
}
