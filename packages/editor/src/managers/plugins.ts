import type { App } from 'vue';
import type { ComposeEditor } from '../editor';
import type { ComposeEditorPlugin } from '../types/plugin';

export class PluginsManager {
  private editor: ComposeEditor;
  private plugins: Set<ComposeEditorPlugin> = new Set();

  constructor(editor: ComposeEditor) {
    this.editor = editor;
  }

  setupPlugins(vueApp: App) {
    this.plugins.forEach((plugin) => {
      plugin({ vueApp, editor: this.editor });
    });
  }

  register(plugin: ComposeEditorPlugin): PluginsManager {
    this.plugins.add(plugin);
    return this;
  }

  unregister(plugin: ComposeEditorPlugin): PluginsManager {
    this.plugins.delete(plugin);
    return this;
  }

  getAllPlugins(): ComposeEditorPlugin[] {
    return Array.from(this.plugins.values());
  }
}
