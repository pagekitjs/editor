import { ComposeEditor, type ComposeEditorOptions } from './editor';
import type { BlockPopoverPromoSlide } from './composables/blocks-popover';

export { ComposeEditor, ComposeEditor as PagekitEditor };
export type { ComposeEditorOptions, ComposeEditorOptions as PagekitEditorOptions, BlockPopoverPromoSlide };

export interface CreatePagekitEditorOptions extends ComposeEditorOptions {
  el?: string | HTMLElement;
}

export type CreateComposeEditorOptions = CreatePagekitEditorOptions;

export function createPagekitEditor(options: CreatePagekitEditorOptions = {}): ComposeEditor {
  const { el, ...editorOptions } = options;

  const editor = new ComposeEditor(editorOptions);

  if (el) {
    editor.mount(el);
  }

  return editor;
}

export const createComposeEditor = createPagekitEditor;
