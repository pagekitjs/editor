import { computed, inject, onMounted, onUnmounted, toRaw } from 'vue';
import { getRegionId } from '@pagekitjs/core';
import type { BlockStructure } from '@pagekitjs/types';
import { useComposeEngine } from './composely-engine';
import type { ComposeEditor } from '../editor';
import { COMPOSE_EDITOR_SYMBOL } from '../constants';

const CLIPBOARD_STORAGE_KEY = 'pagekit:clipboard:v1';

interface StoredClipboardPayload {
  version: 1;
  timestamp: number;
  block: BlockStructure;
}

function readStoredClipboard(): BlockStructure | null {
  if (typeof window === 'undefined' || !window.localStorage) {
    return null;
  }

  try {
    const raw = window.localStorage.getItem(CLIPBOARD_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<StoredClipboardPayload>;
    if (parsed && parsed.version === 1 && parsed.block && typeof parsed.block.type === 'string') {
      return parsed.block;
    }
  } catch {
    // Ignore storage read / JSON errors
  }

  return null;
}

function writeStoredClipboard(block: BlockStructure | null): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    if (!block) {
      window.localStorage.removeItem(CLIPBOARD_STORAGE_KEY);
      return;
    }

    const payload: StoredClipboardPayload = {
      version: 1,
      timestamp: Date.now(),
      block,
    };
    window.localStorage.setItem(CLIPBOARD_STORAGE_KEY, JSON.stringify(payload));
  } catch {
    // Ignore quota or storage errors; in-memory clipboard still works
  }
}

export function serializeClipboardBlock(block: BlockStructure): string {
  const payload: StoredClipboardPayload = {
    version: 1,
    timestamp: Date.now(),
    block,
  };
  return JSON.stringify(payload);
}

export function deserializeClipboardBlock(raw: string | null): BlockStructure | null {
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<StoredClipboardPayload>;
    if (parsed && parsed.version === 1 && parsed.block && typeof parsed.block.type === 'string') {
      return parsed.block;
    }
  } catch {
    // Invalid JSON
  }
  return null;
}

export function useClipboard() {
  const editor = inject<ComposeEditor>(COMPOSE_EDITOR_SYMBOL);
  if (!editor) {
    throw new Error('useClipboard must be used within a component that has access to ComposeEditor');
  }

  const { engine, pasteBlock } = useComposeEngine();
  const uiManager = editor.ui;

  // Hydrate from localStorage on first use so copy survives page reloads & tabs
  if (!uiManager.state.clipboard.copiedBlock) {
    const stored = readStoredClipboard();
    if (stored) {
      uiManager.state.clipboard.copiedBlock = stored;
    }
  }

  const handleStorageEvent = (event: StorageEvent) => {
    if (event.key !== CLIPBOARD_STORAGE_KEY) {
      return;
    }

    const block = deserializeClipboardBlock(event.newValue);
    uiManager.state.clipboard.copiedBlock = block;
  };

  onMounted(() => {
    if (typeof window !== 'undefined') {
      window.addEventListener('storage', handleStorageEvent);
    }
  });

  onUnmounted(() => {
    if (typeof window !== 'undefined') {
      window.removeEventListener('storage', handleStorageEvent);
    }
  });

  const copiedBlock = computed(() => uiManager.state.clipboard.copiedBlock);
  const hasCopiedBlock = computed(() => copiedBlock.value !== null);

  function copyBlock(blockId: string): void {
    try {
      const structure = engine.exportBlockAsNestedStructure(blockId);
      uiManager.copyBlock(structure);
      writeStoredClipboard(structure);
    } catch (error) {
      console.error('Failed to copy block:', error);
    }
  }

  function canPasteAfter(targetBlockId: string): boolean {
    const copied = copiedBlock.value;
    if (!copied) {
      return false;
    }

    const targetBlock = engine.getBlockById(targetBlockId);
    if (!targetBlock) {
      return false;
    }

    if (targetBlock.parentId) {
      const parentBlock = engine.getBlockById(targetBlock.parentId);
      if (!parentBlock) {
        return false;
      }

      const blocksManager = engine.getBlocksManager();
      if (!blocksManager.canBeChild(copied.type, parentBlock.type)) {
        return false;
      }

      if (parentBlock.static || parentBlock.locked) {
        return false;
      }
    }

    return true;
  }

  function pasteBlockAfter(targetBlockId: string): void {
    const copied = copiedBlock.value;
    if (!copied || !canPasteAfter(targetBlockId)) {
      return;
    }

    const rawCopied = toRaw(copied);

    const targetBlock = engine.getBlockById(targetBlockId)!;
    const parentId = targetBlock.parentId;
    let index: number | undefined;

    if (parentId) {
      const parent = engine.getBlockById(parentId)!;
      const targetIndex = parent.children.indexOf(targetBlockId);
      index = targetIndex + 1;

      pasteBlock(rawCopied, { parentId, index });
    } else {
      const page = engine.getPage();
      const region = page.regions.find((r) => r.blocks.includes(targetBlockId));

      if (region) {
        const targetIndex = region.blocks.indexOf(targetBlockId);
        index = targetIndex + 1;
        pasteBlock(rawCopied, { regionId: getRegionId(region), index });
      }
    }
  }

  function clearClipboard(): void {
    uiManager.clearClipboard();
    writeStoredClipboard(null);
  }

  function copyBlockAsJSON(blockId: string): void {
    try {
      const structure = engine.exportBlockAsNestedStructure(blockId);
      const json = JSON.stringify(structure, null, 2);

      navigator.clipboard.writeText(json).then(
        () => {
          uiManager.toast({
            title: 'Block copied as JSON',
            type: 'success',
          });
        },
        (error) => {
          console.error('Failed to copy to clipboard:', error);
          uiManager.toast({
            title: 'Failed to copy to clipboard',
            type: 'error',
          });
        }
      );
    } catch (error) {
      console.error('Failed to copy block as JSON:', error);
    }
  }

  return {
    copiedBlock,
    hasCopiedBlock,
    copyBlock,
    canPasteAfter,
    pasteBlockAfter,
    clearClipboard,
    copyBlockAsJSON,
  };
}
