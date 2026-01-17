import type { App } from 'vue';
import type { ComposeEditor } from '../editor';

export interface PluginContext {
  vueApp: App;
  editor: ComposeEditor;
}

export type ComposeEditorPlugin = (context: PluginContext) => void;
