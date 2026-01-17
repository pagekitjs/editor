import { ComposeEditor, type ComposeEditorOptions } from './editor';

export { ComposeEditor };

export interface CreateCraftileEditorOptions extends ComposeEditorOptions {
  el?: string | HTMLElement;
}

export function createCraftileEditor(options: CreateCraftileEditorOptions = {}): ComposeEditor {
  const { el, ...editorOptions } = options;

  const editor = new ComposeEditor(editorOptions);

  if (el) {
    editor.mount(el);
  }

  return editor;
}
