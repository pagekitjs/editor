import type { EventBus } from '@composely/event-bus';
import type { Engine } from '@composely/core';
import type { DirectEditableProperty, DirectEditConfig } from '@composely/types';
import type { PreviewManager } from './preview';

export interface DirectEditState {
  activeEdit: {
    blockId: string;
    propertyId: string;
    initialValue: string;
    rect: DOMRect;
  } | null;
  registeredEditables: Map<string, DirectEditableProperty[]>;
  immediateMode: boolean;
}

export class DirectEditManager {
  public readonly state: DirectEditState;
  private events: EventBus;
  private preview: PreviewManager;
  private engine: Engine;

  constructor(events: EventBus, preview: PreviewManager, engine: Engine) {
    this.events = events;
    this.preview = preview;
    this.engine = engine;

    this.state = reactive({
      activeEdit: null,
      registeredEditables: new Map(),
      immediateMode: false,
    });

    this.preview.onReady(() => {
      // Listen for direct edit messages from preview
      this.preview.onMessage('composely.direct-edit.start', (data) => {
        this.handleEditStart(data);
      });

      this.preview.onMessage('composely.direct-edit.change', (data) => {
        this.handleEditChange(data);
      });

      this.preview.onMessage('composely.direct-edit.end', (data) => {
        this.handleEditEnd(data);
      });

      // Sync editables to preview when ready
      this.syncEditablesToPreview();
    });
  }

  /**
   * Register an editable property for a block type.
   * When a user double-clicks on the specified element in the preview,
   * they can edit the property value directly.
   */
  registerEditable(config: DirectEditableProperty): void {
    const existing = this.state.registeredEditables.get(config.blockType) || [];

    // Check if already registered
    const existingIndex = existing.findIndex((e) => e.propertyId === config.propertyId);
    if (existingIndex >= 0) {
      existing[existingIndex] = config;
    } else {
      existing.push(config);
    }

    this.state.registeredEditables.set(config.blockType, existing);
    this.syncEditablesToPreview();

    this.events.emit('direct-edit:register', { config });
  }

  /**
   * Unregister an editable property
   */
  unregisterEditable(blockType: string, propertyId: string): void {
    const existing = this.state.registeredEditables.get(blockType);
    if (!existing) {
      return;
    }

    const index = existing.findIndex((e) => e.propertyId === propertyId);
    if (index >= 0) {
      existing.splice(index, 1);

      if (existing.length === 0) {
        this.state.registeredEditables.delete(blockType);
      }

      this.syncEditablesToPreview();
      this.events.emit('direct-edit:unregister', { blockType, propertyId });
    }
  }

  /**
   * Register multiple editables at once
   */
  registerEditables(configs: DirectEditableProperty[]): void {
    for (const config of configs) {
      this.registerEditable(config);
    }
  }

  /**
   * Convenience method to register a text property as directly editable
   */
  registerTextProperty(blockType: string, propertyId: string, config: DirectEditConfig = {}): void {
    this.registerEditable({
      blockType,
      propertyId,
      config: {
        multiline: false,
        ...config,
      },
    });
  }

  /**
   * Check if a property is registered as editable
   */
  isEditable(blockType: string, propertyId: string): boolean {
    const editables = this.state.registeredEditables.get(blockType);
    return editables?.some((e) => e.propertyId === propertyId) ?? false;
  }

  /**
   * Get all registered editables for a block type
   */
  getEditablesForBlockType(blockType: string): DirectEditableProperty[] {
    return this.state.registeredEditables.get(blockType) || [];
  }

  /**
   * Cancel the current edit session
   */
  cancelEdit(): void {
    if (this.state.activeEdit) {
      this.preview.sendMessage('composely.editor.cancel-direct-edit');
      this.state.activeEdit = null;
      this.state.immediateMode = false;
      this.events.emit('direct-edit:cancel', {});
    }
  }

  /**
   * Check if currently editing
   */
  isEditing(): boolean {
    return this.state.activeEdit !== null;
  }

  /**
   * Get the current immediate mode state
   */
  isImmediateMode(): boolean {
    return this.state.immediateMode;
  }

  /**
   * Handle edit start message from preview
   */
  private handleEditStart(data: { blockId: string; propertyId: string; initialValue: string; rect: DOMRect }): void {
    this.state.activeEdit = {
      blockId: data.blockId,
      propertyId: data.propertyId,
      initialValue: data.initialValue,
      rect: data.rect,
    };

    // Enable immediate mode for real-time updates
    this.state.immediateMode = true;

    this.events.emit('direct-edit:start', {
      blockId: data.blockId,
      propertyId: data.propertyId,
      initialValue: data.initialValue,
    });
  }

  /**
   * Handle edit change message from preview
   */
  private handleEditChange(data: { blockId: string; propertyId: string; value: string }): void {
    if (!this.state.activeEdit) {
      return;
    }

    // Update the property in the engine immediately
    this.engine.setBlockProperty(data.blockId, data.propertyId, data.value);

    this.events.emit('direct-edit:change', {
      blockId: data.blockId,
      propertyId: data.propertyId,
      value: data.value,
    });
  }

  /**
   * Handle edit end message from preview
   */
  private handleEditEnd(data: { blockId: string; propertyId: string; value: string; cancelled: boolean }): void {
    if (!this.state.activeEdit) {
      return;
    }

    // If cancelled, restore the original value
    if (data.cancelled) {
      this.engine.setBlockProperty(data.blockId, data.propertyId, this.state.activeEdit.initialValue);
    }

    this.state.activeEdit = null;
    this.state.immediateMode = false;

    this.events.emit('direct-edit:end', {
      blockId: data.blockId,
      propertyId: data.propertyId,
      value: data.value,
      cancelled: data.cancelled,
    });
  }

  /**
   * Sync registered editables to the preview iframe
   */
  private syncEditablesToPreview(): void {
    const editables: DirectEditableProperty[] = [];

    this.state.registeredEditables.forEach((props) => {
      editables.push(...props);
    });

    this.preview.sendMessage('composely.editor.enable-direct-edit', { editables });
  }
}
