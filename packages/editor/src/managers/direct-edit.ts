import type { EventBus } from '@pagekitjs/event-bus';
import type { Engine } from '@pagekitjs/core';
import type { DirectEditCommand, DirectEditFieldMap, DirectEditFormat, SerializableRect } from '@pagekitjs/types';
import type { PreviewManager } from './preview';

export interface ActiveDirectEdit {
  blockId: string;
  propertyId: string;
  initialValue: string;
  format: DirectEditFormat;
  rect: SerializableRect;
}

export interface DirectEditState {
  activeEdit: ActiveDirectEdit | null;
}

export class DirectEditManager {
  public readonly state: DirectEditState;
  private events: EventBus;
  private preview: PreviewManager;
  private engine: Engine;
  private listenersAttached = false;

  constructor(events: EventBus, preview: PreviewManager, engine: Engine) {
    this.events = events;
    this.preview = preview;
    this.engine = engine;

    this.state = reactive({
      activeEdit: null,
    });

    this.preview.onReady(() => {
      if (!this.listenersAttached) {
        this.preview.onMessage('pagekit.direct-edit.start', (data) => {
          this.handleEditStart(data);
        });

        this.preview.onMessage('pagekit.direct-edit.change', (data) => {
          this.handleEditChange(data);
        });

        this.preview.onMessage('pagekit.direct-edit.end', (data) => {
          this.handleEditEnd(data);
        });

        this.listenersAttached = true;
      }

      this.syncSchemaMetadataToPreview();
    });
  }

  isEditing(): boolean {
    return this.state.activeEdit !== null;
  }

  cancelEdit(): void {
    if (!this.state.activeEdit) {
      return;
    }

    this.preview.sendMessage('pagekit.editor.cancel-direct-edit');
    this.events.emit('direct-edit:cancel', {});
  }

  execCommand(command: DirectEditCommand, url?: string): void {
    if (!this.state.activeEdit || this.state.activeEdit.format !== 'html') {
      return;
    }

    this.preview.sendMessage('pagekit.editor.direct-edit-command', { command, url });
  }

  /**
   * Derives inline editable field metadata from block schemas.
   * No separate registration API is needed: schema properties with type 'richtext'
   * edit as sanitized HTML, and other [data-edit] elements edit as plaintext.
   */
  private buildFieldMetaMap(): DirectEditFieldMap {
    const schemas = this.engine.getBlockSchemas();
    const fields: DirectEditFieldMap = {};

    for (const [blockType, schema] of Object.entries(schemas)) {
      if (!schema?.properties?.length) {
        continue;
      }

      const typeMap: DirectEditFieldMap[string] = {};
      for (const prop of schema.properties) {
        const format: DirectEditFormat = prop.type === 'richtext' ? 'html' : 'text';
        typeMap[prop.id] = {
          format,
          multiline: Boolean(prop.multiline) || prop.type === 'textarea' || prop.type === 'richtext',
          ...(prop.placeholder ? { placeholder: String(prop.placeholder) } : {}),
        };
      }

      fields[blockType] = typeMap;
    }

    return fields;
  }

  private syncSchemaMetadataToPreview(): void {
    const fields = this.buildFieldMetaMap();
    this.preview.sendMessage('pagekit.editor.set-editable-fields', { fields });
  }

  private handleEditStart(data: {
    blockId: string;
    propertyId: string;
    value: string;
    format: DirectEditFormat;
    rect: SerializableRect;
  }): void {
    this.state.activeEdit = {
      blockId: data.blockId,
      propertyId: data.propertyId,
      initialValue: data.value,
      format: data.format,
      rect: {
        top: data.rect.top,
        left: data.rect.left,
        right: data.rect.right,
        bottom: data.rect.bottom,
        width: data.rect.width,
        height: data.rect.height,
      },
    };

    this.events.emit('direct-edit:start', {
      blockId: data.blockId,
      propertyId: data.propertyId,
      initialValue: data.value,
      format: data.format,
    });
  }

  private handleEditChange(data: {
    blockId: string;
    propertyId: string;
    value: string;
    format: DirectEditFormat;
  }): void {
    if (!this.state.activeEdit) {
      return;
    }

    const block = this.engine.getBlockById(data.blockId);
    if (block?.locked) {
      return;
    }

    this.engine.setBlockProperty(data.blockId, data.propertyId, data.value);

    this.events.emit('direct-edit:change', {
      blockId: data.blockId,
      propertyId: data.propertyId,
      value: data.value,
      format: data.format,
    });
  }

  private handleEditEnd(data: {
    blockId: string;
    propertyId: string;
    value: string;
    format: DirectEditFormat;
    cancelled: boolean;
  }): void {
    if (!this.state.activeEdit) {
      return;
    }

    const { initialValue } = this.state.activeEdit;
    const block = this.engine.getBlockById(data.blockId);

    if (!block?.locked) {
      this.engine.batch(() => {
        if (data.cancelled) {
          this.engine.setBlockProperty(data.blockId, data.propertyId, initialValue);
        } else if (block?.properties?.[data.propertyId] !== data.value) {
          this.engine.setBlockProperty(data.blockId, data.propertyId, data.value);
        }
      });
    }

    this.state.activeEdit = null;

    this.events.emit('direct-edit:end', {
      blockId: data.blockId,
      propertyId: data.propertyId,
      value: data.value,
      format: data.format,
      cancelled: data.cancelled,
    });
  }
}
