import { createApp, h, provide, type App } from 'vue';
import { Engine } from '@pagekitjs/core';
import { EventBus } from '@pagekitjs/event-bus';
import type { Block, BlockSchema, BlockStructure, Page } from '@pagekitjs/types';

import Editor from './components/Editor.vue';
import { COMPOSE_EDITOR_SYMBOL } from './constants';
import { UIManager } from './managers/ui';
import type { I18n, I18nConfig } from './types';
import { createI18n } from './composables/i18n';
import type { BlockPopoverPromoSlide, InsertBlockContext } from './composables/blocks-popover';
import { registerDefaultHeaderActions } from './defaults/header-actions';
import { registerDefaultKeyboardShortcuts } from './defaults/keyboard-shortcuts';
import { DevicesManager, type DevicesManagerOptions } from './managers/devices';
import { registerDefaultConfigurationPanels } from './defaults/configuration-panels';
import AccessibilityPanel from './components/AccessibilityPanel.vue';
import { PluginsManager } from './managers/plugins';
import type { ComposeEditorPlugin } from './types/plugin';
import type { EditorTheme } from './types/ui';
import { PreviewManager } from './managers/preview';
import { watchEngineUpdates } from './watch-engine-updates';
import { InspectorManager } from './managers/inspector';
import { DirectEditManager } from './managers/direct-edit';
import { ContextMenuManager } from './managers/context-menu';

export type BlockLabelFunction = (block: Block, schema: BlockSchema | undefined) => string;
export type BlockFilterFunction = (blockSchema: BlockSchema, context: InsertBlockContext) => boolean;
export type SaveHandler = (context: { page: Page; editor: ComposeEditor }) => void | Promise<void>;

export interface ComposeEditorOptions {
  blockSchemas?: BlockSchema[];
  initialPage?: Page;
  devices?: DevicesManagerOptions;
  i18n?: I18nConfig;
  plugins?: ComposeEditorPlugin[];
  blockLabelFunction?: BlockLabelFunction;
  blockFilterFunction?: BlockFilterFunction;
  blocksPopoverPromoSlides?: BlockPopoverPromoSlide[];
  previewUpdateDelay?: number;
  onSave?: SaveHandler;
  theme?: EditorTheme;
  showDirectEditToolbar?: boolean;
  enableAccessibilityPanel?: boolean;
}

export class ComposeEditor {
  public readonly engine: Engine;
  public readonly ui: UIManager;
  public readonly i18n: I18n;
  public readonly events: EventBus;
  public readonly devices: DevicesManager;
  public readonly preview: PreviewManager;
  public readonly plugins: PluginsManager;
  public readonly inspector: InspectorManager;
  public readonly directEdit: DirectEditManager;
  public readonly contextMenu: ContextMenuManager;
  public readonly blockLabelFunction?: BlockLabelFunction;
  public readonly blockFilterFunction?: BlockFilterFunction;
  public readonly blocksPopoverPromoSlides?: BlockPopoverPromoSlide[];
  public readonly previewUpdateDelay?: number;
  private readonly onSaveHandler?: SaveHandler;

  private vueApp: App | null = null;
  private previewKeydownInitialized = false;

  constructor(options: ComposeEditorOptions = {}) {
    this.engine = new Engine({ blockSchemas: options.blockSchemas, page: options.initialPage });

    this.events = new EventBus();
    this.i18n = createI18n(options.i18n);
    this.devices = new DevicesManager(options.devices);
    this.preview = new PreviewManager();
    this.ui = new UIManager(this.events);
    if (options.theme) {
      this.ui.setTheme(options.theme);
    }
    if (options.showDirectEditToolbar !== undefined) {
      this.ui.setShowDirectEditToolbar(options.showDirectEditToolbar);
    }
    if (options.enableAccessibilityPanel !== undefined) {
      this.ui.setAccessibilityPanelEnabled(options.enableAccessibilityPanel);
    }
    this.plugins = new PluginsManager(this);
    this.inspector = new InspectorManager(this.events, this.preview, this.ui, this.engine);
    this.directEdit = new DirectEditManager(this.events, this.preview, this.engine);
    this.contextMenu = new ContextMenuManager(this.events, this.preview, this.ui, this.engine);

    this.blockLabelFunction = options.blockLabelFunction;
    this.blockFilterFunction = options.blockFilterFunction;
    this.blocksPopoverPromoSlides = options.blocksPopoverPromoSlides;
    this.previewUpdateDelay = options.previewUpdateDelay;
    this.onSaveHandler = options.onSave;

    options.plugins?.forEach((plugin) => this.plugins.register(plugin));

    this.setup();
  }

  get hasSaveHandler(): boolean {
    return Boolean(this.onSaveHandler);
  }

  async save(): Promise<void> {
    if (this.ui.state.isSaving || !this.onSaveHandler) {
      return;
    }

    this.ui.state.isSaving = true;
    this.events.emit('save:start', {});

    try {
      await this.onSaveHandler({ page: this.engine.getPage(), editor: this });
      this.ui.state.isDirty = false;
      this.events.emit('save:success', {});
      this.ui.toast({ title: this.i18n.header.saved, type: 'success' });
    } catch (error) {
      this.events.emit('save:error', { error });
      this.ui.toast({ title: this.i18n.header.saveFailed, type: 'error' });
    } finally {
      this.ui.state.isSaving = false;
    }
  }

  /**
   * Shortcut method to get the current selected block
   */
  getActiveBlock(): Block | undefined {
    return this.ui.state.selectedBlockId ? this.engine.getBlockById(this.ui.state.selectedBlockId) : undefined;
  }

  getBlockProperty(blockId: string, propertyKey: string) {
    const block = this.engine.getBlockById(blockId);

    if (!block) {
      return null;
    }

    return block.properties[propertyKey];
  }

  setBlockProperty(blockId: string, propertyKey: string, propertyValue: any): void {
    return this.engine.setBlockProperty(blockId, propertyKey, propertyValue);
  }

  replacePage(newPage: Page): void {
    this.engine.replacePage(newPage);
    this.ui.setDirty(false);
  }

  replaceRegion(regionId: string, structures: BlockStructure[]): void {
    return this.engine.replaceRegion(regionId, structures);
  }

  batch<T>(callback: () => T): T {
    return this.engine.batch(callback);
  }

  private setup() {
    registerDefaultHeaderActions(this.ui, { hasSaveHandler: this.hasSaveHandler });
    registerDefaultKeyboardShortcuts(this.ui);
    registerDefaultConfigurationPanels(this.ui);

    const syncAccessibilityPanel = (enabled: boolean) => {
      if (enabled) {
        this.ui.registerSidebarPanel({
          id: 'accessibility',
          title: 'Accessibility',
          render: AccessibilityPanel,
          order: 50,
        });
      } else {
        this.ui.state.sidebarPanels.delete('accessibility');
        if (this.ui.state.activeSidebarPanel === 'accessibility') {
          this.ui.state.activeSidebarPanel = 'layers';
        }
      }
    };

    syncAccessibilityPanel(this.ui.state.enableAccessibilityPanel);
    this.events.on('ui:accessibility-panel:change', ({ enabled }: { enabled: boolean }) => {
      syncAccessibilityPanel(enabled);
    });

    // Sync shortcuts to preview iframe whenever ready or shortcuts change
    const syncShortcutsToPreview = () => {
      this.preview.sendMessage('pagekit.editor.shortcuts', {
        shortcuts: this.ui.getShortcutDescriptors(),
      });
    };

    this.preview.onReady(() => {
      if (!this.previewKeydownInitialized) {
        this.preview.onMessage('pagekit.preview.keydown', (payload) => {
          this.ui.handleKeyboardEvent(payload, this, { inInput: payload.inInput });
        });
        this.previewKeydownInitialized = true;
      }
    });

    this.preview.onDocumentReady(() => {
      syncShortcutsToPreview();
    });

    this.events.on('ui:shortcuts:change', () => {
      if (this.preview.state.isIframeReady) {
        syncShortcutsToPreview();
      }
    });

    this.vueApp = createApp({
      setup: () => {
        provide(COMPOSE_EDITOR_SYMBOL, this);

        const stopWatching = this.setupEngineWatcher(this.previewUpdateDelay ?? 150);
        const stopRemoveListener = this.engine.on('block:remove', ({ blockId }) => {
          if (this.ui.state.selectedBlockId === blockId) {
            this.ui.clearSelectedBlock();
          }
        });

        const stopPatchListener = this.engine.on('blocks:patch', ({ removed }) => {
          const selectedBlockId = this.ui.state.selectedBlockId;
          if (selectedBlockId && removed.includes(selectedBlockId)) {
            this.ui.clearSelectedBlock();
          }
        });

        onBeforeUnmount(() => {
          stopWatching();
          stopRemoveListener();
          stopPatchListener();
        });

        return () => h(Editor);
      },
    });

    this.plugins.setupPlugins(this.vueApp);
  }

  private setupEngineWatcher(debounceMs: number) {
    return watchEngineUpdates(this.engine, {
      debounceMs,
      onUpdates: (updates) => {
        // Mark page as dirty on engine updates
        this.ui.setDirty(true);

        // Send updates to preview iframe
        this.preview.sendMessage('pagekit.editor.updates', updates);

        // Emit event for plugins
        this.events.emit('updates', updates);
      },
    });
  }

  mount(element: string | HTMLElement): void {
    this.vueApp!.mount(element);
  }
}
