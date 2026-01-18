import { ComposeEditor, type ComposeEditorOptions } from './editor';

export { ComposeEditor };

export interface CreateComposeEditorOptions extends ComposeEditorOptions {
  el?: string | HTMLElement;
}

export function createComposeEditor(options: CreateComposeEditorOptions = {}): ComposeEditor {
  const { el, ...editorOptions } = options;

  const editor = new ComposeEditor(editorOptions);

  if (el) {
    editor.mount(el);
  }

  return editor;
}
