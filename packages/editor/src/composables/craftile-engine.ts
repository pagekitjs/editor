import { useBlocksEngine, type UseBlocksEngineReturn } from '@composely/core/vue';
import type { ComposeEditor } from '../editor';
import { CRAFTILE_EDITOR_SYMBOL } from '../constants';

export function useCraftileEngine(): UseBlocksEngineReturn {
  const editor = inject<ComposeEditor>(CRAFTILE_EDITOR_SYMBOL);

  if (!editor) {
    throw new Error('useCraftileEngine must be used within a component that has access to ComposeEditor');
  }

  return useBlocksEngine(editor.engine);
}
