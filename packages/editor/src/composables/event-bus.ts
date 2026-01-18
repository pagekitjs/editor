import type { EventBus } from '@composely/event-bus';
import type { ComposeEditor } from '../editor';
import { CRAFTILE_EDITOR_SYMBOL } from '../constants';

export function useEventBus(): EventBus {
  const editor = inject<ComposeEditor>(CRAFTILE_EDITOR_SYMBOL);

  if (!editor) {
    throw new Error('useEventBus must be used within a component that has access to ComposeEditor');
  }

  return editor.events;
}
