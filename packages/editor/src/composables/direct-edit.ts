import type { DirectEditCommand } from '@pagekitjs/types';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';

export function useDirectEdit() {
  const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL);

  if (!editor) {
    throw new Error('useDirectEdit must be used within a component that has access to ComposeEditor');
  }

  const activeEdit = computed(() => editor.directEdit.state.activeEdit);
  const isEditing = computed(() => editor.directEdit.isEditing());
  const isToolbarVisible = computed(() =>
    Boolean(editor.ui.state.showDirectEditToolbar && activeEdit.value && activeEdit.value.format === 'html')
  );

  return {
    state: editor.directEdit.state,
    activeEdit,
    isEditing,
    isToolbarVisible,
    execCommand: (command: DirectEditCommand, url?: string) => editor.directEdit.execCommand(command, url),
    cancelEdit: () => editor.directEdit.cancelEdit(),
  };
}
