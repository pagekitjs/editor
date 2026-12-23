import { createToaster } from '@ark-ui/vue/toast';
import type { EventBus } from '@pagekitjs/event-bus';
import type { BlockStructure } from '@pagekitjs/types';
import type {
  ConfigurationPanel,
  EditorTheme,
  HeaderAction,
  KeyboardShortcut,
  ModalConfig,
  PropertyFieldConfig,
  SaveMenuItem,
  SidebarPanel,
  ToastSettings,
} from './../types/ui';
import type { ComposeEditor } from '../editor';
import { eventToShortcutCandidates, isTypingTarget, normalizeShortcut, type KeyEventLike } from '../utils/shortcuts';

export interface UIState {
  activeSidebarPanel: string;
  sidebarPanels: Map<string, SidebarPanel>;
  headerActions: Map<string, HeaderAction>;
  configurationPanels: Map<string, ConfigurationPanel>;
  modals: Map<string, ModalConfig>;
  openModals: string[];
  keyboardShortcuts: Map<string, KeyboardShortcut>;
  propertyFields: Map<string, PropertyFieldConfig>;
  saveMenuItems: Map<string, SaveMenuItem>;

  selectedBlockId: string | null;
  layersPanel: {
    expandedBlocks: Set<string>;
  };
  clipboard: {
    copiedBlock: BlockStructure | null;
  };
  sidebarCollapsed: boolean;
  alignPropertiesPanel: 'left' | 'right';
  toastSettings: ToastSettings;
  blocksDisplayMode: 'popover' | 'panel';
  theme: EditorTheme;
  isDirty: boolean;
  isSaving: boolean;
  showDirectEditToolbar: boolean;
  enableAccessibilityPanel: boolean;
}

export class UIManager {
  private events: EventBus;
  public readonly state: UIState;
  public readonly toaster: ReturnType<typeof createToaster>;

  constructor(events: EventBus) {
    this.events = events;
    this.state = reactive({
      activeSidebarPanel: 'layers',
      sidebarPanels: new Map(),
      headerActions: new Map(),
      configurationPanels: new Map(),
      modals: new Map(),
      openModals: [],
      keyboardShortcuts: new Map(),
      propertyFields: new Map(),
      saveMenuItems: new Map(),

      selectedBlockId: null,
      layersPanel: {
        expandedBlocks: new Set<string>(),
      },
      clipboard: {
        copiedBlock: null,
      },
      sidebarCollapsed: false,
      alignPropertiesPanel: 'right',
      toastSettings: {
        colorScheme: 'dark',
        position: 'top',
      },
      blocksDisplayMode: 'panel',
      theme: 'light',
      isDirty: false,
      isSaving: false,
      showDirectEditToolbar: true,
      enableAccessibilityPanel: false,
    });

    this.toaster = createToaster({
      placement: this.state.toastSettings.position,
      overlap: true,
      gap: 16,
    });
  }

  private generateId(prefix: string): string {
    return prefix + '-' + (Date.now().toString(36) + Math.random().toString(36).substr(2));
  }

  setSelectedBlock(blockId: string | null): void {
    const previousBlockId = this.state.selectedBlockId;
    this.state.selectedBlockId = blockId;

    if (blockId !== null && blockId !== previousBlockId) {
      this.events.emit('ui:block:select', { blockId });
    }
  }

  clearSelectedBlock(): void {
    if (!this.state.selectedBlockId) {
      return;
    }

    this.state.selectedBlockId = null;
    this.events.emit('ui:block:clear-selection', { blockId: null });
  }

  toast(titleOrOptions: string | Parameters<typeof this.toaster.create>[0]) {
    if (typeof titleOrOptions === 'string') {
      this.toaster.create({ description: titleOrOptions, type: 'info' });
    } else {
      this.toaster.create(titleOrOptions);
    }
  }

  registerSidebarPanel(config: SidebarPanel): void {
    const finalConfig = {
      ...config,
      id: config.id || this.generateId('sidebar-panel'),
      render: typeof config.render === 'object' ? markRaw(config.render) : config.render,
      icon: config.icon && typeof config.icon === 'object' ? markRaw(config.icon) : config.icon,
    };

    this.state.sidebarPanels.set(finalConfig.id, finalConfig);
  }

  removeSidebarPanel(panelId: string): void {
    this.state.sidebarPanels.delete(panelId);
  }

  registerHeaderAction(config: HeaderAction): void {
    if (!config.render && !config.button) {
      throw new Error('HeaderAction must have either a render or button configuration');
    }

    if (config.render && config.button) {
      throw new Error('HeaderAction cannot have both render and button configurations');
    }

    const finalConfig = {
      ...config,
      id: config.id || this.generateId('header-action'),
      render: typeof config.render === 'object' ? markRaw(config.render) : config.render,
    };

    this.state.headerActions.set(finalConfig.id, finalConfig);
  }

  updateHeaderAction(actionId: string, patch: Partial<Omit<HeaderAction, 'id'>>): void {
    const existing = this.state.headerActions.get(actionId);
    if (!existing) {
      return;
    }

    const updated: HeaderAction = {
      ...existing,
      ...patch,
      id: existing.id,
      render:
        patch.render !== undefined
          ? typeof patch.render === 'object'
            ? markRaw(patch.render)
            : patch.render
          : existing.render,
      button: patch.button ? { ...existing.button, ...patch.button } : existing.button,
    };

    this.state.headerActions.set(actionId, updated);
  }

  removeHeaderAction(actionId: string): void {
    this.state.headerActions.delete(actionId);
  }

  registerConfigurationPanel(config: ConfigurationPanel): void {
    const finalConfig = {
      ...config,
      id: config.id || this.generateId('config-panel'),
      render: typeof config.render === 'object' ? markRaw(config.render) : config.render,
      icon: config.icon && typeof config.icon === 'object' ? markRaw(config.icon) : config.icon,
    };

    this.state.configurationPanels.set(finalConfig.id, finalConfig);
  }

  removeConfigurationPanel(panelId: string): void {
    this.state.configurationPanels.delete(panelId);
  }

  registerPropertyField(config: PropertyFieldConfig): void {
    const finalConfig = {
      ...config,
      render: typeof config.render === 'object' ? markRaw(config.render) : config.render,
    };

    this.state.propertyFields.set(config.type, finalConfig);
  }

  removePropertyField(type: string): void {
    this.state.propertyFields.delete(type);
  }

  registerModal(config: ModalConfig): void {
    const finalConfig = {
      ...config,
      id: config.id || this.generateId('modal'),
      render: typeof config.render === 'object' ? markRaw(config.render) : config.render,
    };

    this.state.modals.set(finalConfig.id, finalConfig);
  }

  unregisterModal(id: string): void {
    this.state.modals.delete(id);
    this.closeModal(id);
  }

  openModal(id: string): void {
    if (!this.state.openModals.includes(id)) {
      this.state.openModals.push(id);
      this.events.emit('ui:modal:open', { modalId: id });
    }
  }

  closeModal(id: string): void {
    const index = this.state.openModals.indexOf(id);
    if (index >= 0) {
      this.state.openModals.splice(index, 1);
      this.events.emit('ui:modal:close', { modalId: id });
    }
  }

  registerKeyboardShortcut(config: KeyboardShortcut): void {
    const normalizedKey = normalizeShortcut(config.key);
    this.state.keyboardShortcuts.set(normalizedKey, {
      ...config,
      key: normalizedKey,
    });
    this.events.emit('ui:shortcuts:change', {});
  }

  removeKeyboardShortcut(key: string): void {
    this.state.keyboardShortcuts.delete(normalizeShortcut(key));
    this.events.emit('ui:shortcuts:change', {});
  }

  getShortcutDescriptors(): Array<{ key: string; allowInInput?: boolean }> {
    return Array.from(this.state.keyboardShortcuts.values()).map((s) => ({
      key: s.key,
      allowInInput: s.allowInInput,
    }));
  }

  handleKeyboardEvent(
    event: KeyEventLike,
    editor: ComposeEditor,
    options: { target?: EventTarget | null; inInput?: boolean } = {}
  ): boolean {
    const candidates = eventToShortcutCandidates(event);
    if (candidates.length === 0) return false;

    const inInput = options.inInput ?? isTypingTarget(options.target ?? null);

    for (const candidate of candidates) {
      const shortcut = this.state.keyboardShortcuts.get(candidate);
      if (!shortcut) continue;
      if (inInput && !shortcut.allowInInput) continue;

      shortcut.handler({ editor });
      return true;
    }

    return false;
  }

  registerSaveMenuItem(item: SaveMenuItem): void {
    this.state.saveMenuItems.set(item.id, item);
  }

  removeSaveMenuItem(id: string): void {
    this.state.saveMenuItems.delete(id);
  }

  setTheme(theme: EditorTheme): void {
    this.state.theme = theme;
    this.events.emit('ui:theme:change', { theme });
  }

  setDirty(dirty: boolean): void {
    this.state.isDirty = dirty;
  }

  copyBlock(block: BlockStructure): void {
    this.state.clipboard.copiedBlock = block;
    this.events.emit('ui:clipboard:copy', { block });
  }

  getCopiedBlock(): BlockStructure | null {
    return this.state.clipboard.copiedBlock;
  }

  clearClipboard(): void {
    this.state.clipboard.copiedBlock = null;
    this.events.emit('ui:clipboard:clear', {});
  }

  toggleSidebar(): void {
    this.state.sidebarCollapsed = !this.state.sidebarCollapsed;
    this.events.emit('ui:sidebar:toggle', { collapsed: this.state.sidebarCollapsed });
  }

  setSidebarCollapsed(collapsed: boolean): void {
    this.state.sidebarCollapsed = collapsed;
    this.events.emit('ui:sidebar:toggle', { collapsed });
  }

  setAlignPropertiesPanel(align: 'left' | 'right'): void {
    this.state.alignPropertiesPanel = align;
    this.events.emit('ui:align-properties:toggle', { align });
  }

  setToastSettings(settings: ToastSettings): void {
    this.state.toastSettings = settings;
    this.events.emit('ui:toast-notify:settings', { settings });
  }

  setBlocksDisplayMode(mode: 'popover' | 'panel'): void {
    this.state.blocksDisplayMode = mode;
    this.events.emit('ui:blocks-display-mode:change', { mode });
  }

  setShowDirectEditToolbar(show: boolean): void {
    this.state.showDirectEditToolbar = show;
    this.events.emit('ui:direct-edit-toolbar:change', { show });
  }

  setAccessibilityPanelEnabled(enabled: boolean): void {
    this.state.enableAccessibilityPanel = enabled;
    this.events.emit('ui:accessibility-panel:change', { enabled });
  }
}
