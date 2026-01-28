import type { DirectEditableProperty, DirectEditConfig } from '@composely/types';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';

export function useDirectEdit() {
  const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL);

  if (!editor) {
    throw new Error('useDirectEdit must be used within a component that has access to ComposeEditor');
  }

  const activeEdit = computed(() => editor.directEdit.state.activeEdit);
  const isEditing = computed(() => editor.directEdit.isEditing());
  const isImmediateMode = computed(() => editor.directEdit.isImmediateMode());

  return {
    state: editor.directEdit.state,
    activeEdit,
    isEditing,
    isImmediateMode,

    // Registration methods
    registerEditable: (config: DirectEditableProperty) => editor.directEdit.registerEditable(config),
    unregisterEditable: (blockType: string, propertyId: string) =>
      editor.directEdit.unregisterEditable(blockType, propertyId),
    registerEditables: (configs: DirectEditableProperty[]) => editor.directEdit.registerEditables(configs),
    registerTextProperty: (blockType: string, propertyId: string, config?: DirectEditConfig) =>
      editor.directEdit.registerTextProperty(blockType, propertyId, config),

    // Query methods
    isPropertyEditable: (blockType: string, propertyId: string) => editor.directEdit.isEditable(blockType, propertyId),
    getEditablesForBlockType: (blockType: string) => editor.directEdit.getEditablesForBlockType(blockType),

    // Control methods
    cancelEdit: () => editor.directEdit.cancelEdit(),
  };
}
