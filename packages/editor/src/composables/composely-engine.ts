import { useBlocksEngine, type UseBlocksEngineReturn } from '@composely/core/vue';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';

export function useComposeEngine(): UseBlocksEngineReturn {
  const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL);

  if (!editor) {
    throw new Error('useComposeEngine must be used within a component that has access to ComposeEditor');
  }

  return useBlocksEngine(editor.engine);
}
