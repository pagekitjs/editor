import type { WindowMessenger } from '@pagekitjs/messenger';
import type {
  DirectEditCommand,
  DirectEditFieldMap,
  DirectEditFormat,
  SerializableRect,
  WindowMessages,
} from '@pagekitjs/types';
import { sanitizeHtml, sanitizeUrl } from './sanitize';

interface ActiveEdit {
  blockId: string;
  blockType: string;
  propertyId: string;
  element: HTMLElement;
  format: DirectEditFormat;
  multiline: boolean;
  originalValue: string;
  previousContentEditable: string;
}

const CHANGE_DEBOUNCE_MS = 150;

function toSerializableRect(rect: DOMRect): SerializableRect {
  return {
    top: rect.top,
    left: rect.left,
    right: rect.right,
    bottom: rect.bottom,
    width: rect.width,
    height: rect.height,
  };
}

export class DirectEditHandler {
  private messenger: WindowMessenger<WindowMessages>;
  private fieldMeta: DirectEditFieldMap = {};
  private activeEdit: ActiveEdit | null = null;
  private enabled = false;
  private changeTimer: ReturnType<typeof setTimeout> | null = null;

  constructor(messenger: WindowMessenger<WindowMessages>) {
    this.messenger = messenger;

    this.messenger.listen('pagekit.editor.set-editable-fields', (data) => {
      if (data?.fields) {
        this.fieldMeta = data.fields;
      }
    });

    this.messenger.listen('pagekit.editor.direct-edit-command', (data) => {
      if (data?.command) {
        this.execCommand(data.command, data.url);
      }
    });

    this.messenger.listen('pagekit.editor.cancel-direct-edit', () => {
      this.cancelEdit();
    });

    this.setupEventListeners();
  }

  enable(): void {
    this.enabled = true;
  }

  disable(): void {
    this.enabled = false;
    this.cancelEdit();
  }

  /**
   * Returns true if the given element is currently locked by an active inline edit.
   * Renderers (e.g. morphdom) should skip replacing locked elements to keep caret/focus intact.
   */
  isElementLocked(element: Node | null): boolean {
    if (!this.activeEdit || !element) {
      return false;
    }
    return element === this.activeEdit.element;
  }

  getLockedElement(): HTMLElement | null {
    return this.activeEdit?.element ?? null;
  }

  isEditing(): boolean {
    return this.activeEdit !== null;
  }

  getActiveEdit(): { blockId: string; propertyId: string; format: DirectEditFormat } | null {
    if (!this.activeEdit) {
      return null;
    }
    return {
      blockId: this.activeEdit.blockId,
      propertyId: this.activeEdit.propertyId,
      format: this.activeEdit.format,
    };
  }

  cancelEdit(): void {
    if (this.activeEdit) {
      this.endEdit(true);
    }
  }

  private setupEventListeners(): void {
    document.addEventListener('dblclick', this.handleDoubleClick.bind(this));
    document.addEventListener('input', this.handleInput.bind(this));
    document.addEventListener('focusout', this.handleFocusOut.bind(this));
    document.addEventListener('keydown', this.handleKeydown.bind(this));
    document.addEventListener('paste', this.handlePaste.bind(this));
  }

  private readElementValue(element: HTMLElement, format: DirectEditFormat): string {
    if (format === 'html') {
      return sanitizeHtml(element.innerHTML);
    }
    return element.textContent || '';
  }

  private writeElementValue(element: HTMLElement, value: string, format: DirectEditFormat): void {
    if (format === 'html') {
      element.innerHTML = value;
    } else {
      element.textContent = value;
    }
  }

  private getFieldMeta(
    blockType: string,
    propertyId: string
  ): { format: DirectEditFormat; multiline: boolean; placeholder?: string } {
    const meta = this.fieldMeta[blockType]?.[propertyId];
    if (meta) {
      return {
        format: meta.format,
        multiline: Boolean(meta.multiline) || meta.format === 'html',
        placeholder: meta.placeholder,
      };
    }

    return {
      format: 'text',
      multiline: false,
    };
  }

  private handleDoubleClick(e: MouseEvent): void {
    if (!this.enabled) {
      return;
    }

    const target = e.target as HTMLElement | null;
    if (!target) {
      return;
    }

    const editableElement = target.closest('[data-edit]') as HTMLElement | null;
    if (!editableElement) {
      return;
    }

    const propertyId = editableElement.dataset.edit;
    const blockElement = editableElement.closest('[data-block]') as HTMLElement | null;
    if (!propertyId || !blockElement) {
      return;
    }

    const blockId = blockElement.dataset.block;
    const blockType = blockElement.dataset.blockType || '';
    if (!blockId) {
      return;
    }

    // If already editing this exact element, let browser handle word selection
    if (this.activeEdit?.element === editableElement) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    if (this.activeEdit) {
      this.endEdit(false);
    }

    this.startEdit(blockId, blockType, propertyId, editableElement);
  }

  private startEdit(blockId: string, blockType: string, propertyId: string, element: HTMLElement): void {
    const { format, multiline, placeholder } = this.getFieldMeta(blockType, propertyId);
    const originalValue = this.readElementValue(element, format);
    const previousContentEditable = element.getAttribute('contenteditable') ?? 'inherit';

    // Use plaintext-only for text mode when supported
    element.setAttribute('contenteditable', format === 'html' ? 'true' : 'plaintext-only');
    if (format === 'text' && element.contentEditable !== 'plaintext-only') {
      element.setAttribute('contenteditable', 'true');
    }

    if (!originalValue && placeholder) {
      element.dataset.placeholder = placeholder;
    }

    element.focus();

    this.activeEdit = {
      blockId,
      blockType,
      propertyId,
      element,
      format,
      multiline,
      originalValue,
      previousContentEditable,
    };

    this.messenger.send('pagekit.direct-edit.start', {
      blockId,
      propertyId,
      value: originalValue,
      format,
      rect: toSerializableRect(element.getBoundingClientRect()),
    });
  }

  private handleInput(e: Event): void {
    if (!this.activeEdit || e.target !== this.activeEdit.element) {
      return;
    }

    this.scheduleChangeEmit();
  }

  private scheduleChangeEmit(): void {
    if (this.changeTimer !== null) {
      clearTimeout(this.changeTimer);
    }

    this.changeTimer = setTimeout(() => {
      this.changeTimer = null;
      this.emitChange();
    }, CHANGE_DEBOUNCE_MS);
  }

  private emitChange(): void {
    if (!this.activeEdit) {
      return;
    }

    const value = this.readElementValue(this.activeEdit.element, this.activeEdit.format);

    this.messenger.send('pagekit.direct-edit.change', {
      blockId: this.activeEdit.blockId,
      propertyId: this.activeEdit.propertyId,
      value,
      format: this.activeEdit.format,
    });
  }

  private handleFocusOut(e: FocusEvent): void {
    if (!this.activeEdit || e.target !== this.activeEdit.element) {
      return;
    }

    const related = e.relatedTarget as Node | null;
    if (related && this.activeEdit.element.contains(related)) {
      return;
    }

    this.endEdit(false);
  }

  private handleKeydown(e: KeyboardEvent): void {
    if (!this.activeEdit || e.target !== this.activeEdit.element) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.cancelEdit();
      return;
    }

    if (e.key === 'Enter' && !this.activeEdit.multiline) {
      e.preventDefault();
      e.stopPropagation();
      this.endEdit(false);
    }
  }

  private handlePaste(e: ClipboardEvent): void {
    if (!this.activeEdit || e.target !== this.activeEdit.element) {
      return;
    }

    e.preventDefault();

    const clipboard = e.clipboardData;
    if (!clipboard) {
      return;
    }

    if (this.activeEdit.format === 'html') {
      const html = clipboard.getData('text/html');
      const clean = html ? sanitizeHtml(html) : clipboard.getData('text/plain');
      document.execCommand(html ? 'insertHTML' : 'insertText', false, clean);
    } else {
      const text = clipboard.getData('text/plain');
      document.execCommand('insertText', false, text);
    }

    this.scheduleChangeEmit();
  }

  private execCommand(command: DirectEditCommand, url?: string): void {
    if (!this.activeEdit || this.activeEdit.format !== 'html') {
      return;
    }

    this.activeEdit.element.focus();

    switch (command) {
      case 'bold':
        document.execCommand('bold', false);
        break;
      case 'italic':
        document.execCommand('italic', false);
        break;
      case 'underline':
        document.execCommand('underline', false);
        break;
      case 'link': {
        const safe = url ? sanitizeUrl(url) : null;
        if (safe) {
          document.execCommand('createLink', false, safe);
        }
        break;
      }
      case 'clear':
        document.execCommand('removeFormat', false);
        break;
    }

    this.emitChange();
  }

  private endEdit(cancelled: boolean): void {
    if (!this.activeEdit) {
      return;
    }

    if (this.changeTimer !== null) {
      clearTimeout(this.changeTimer);
      this.changeTimer = null;
    }

    const edit = this.activeEdit;
    this.activeEdit = null;

    const value = cancelled ? edit.originalValue : this.readElementValue(edit.element, edit.format);

    if (edit.previousContentEditable === 'inherit') {
      edit.element.removeAttribute('contenteditable');
    } else {
      edit.element.setAttribute('contenteditable', edit.previousContentEditable);
    }
    delete edit.element.dataset.placeholder;

    if (cancelled) {
      this.writeElementValue(edit.element, edit.originalValue, edit.format);
    }

    this.messenger.send('pagekit.direct-edit.end', {
      blockId: edit.blockId,
      propertyId: edit.propertyId,
      value,
      format: edit.format,
      cancelled,
    });
  }
}
