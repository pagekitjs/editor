import type { WindowMessenger } from '@composely/messenger';
import type { DirectEditableProperty, WindowMessages } from '@composely/types';

interface ActiveEdit {
  blockId: string;
  propertyId: string;
  element: HTMLElement;
  originalValue: string;
}

export class DirectEditHandler {
  private messenger: WindowMessenger<WindowMessages>;
  private editables: Map<string, DirectEditableProperty[]> = new Map();
  private activeEdit: ActiveEdit | null = null;
  private enabled = false;

  constructor(messenger: WindowMessenger<WindowMessages>) {
    this.messenger = messenger;

    // Listen for editor messages
    this.messenger.listen('composely.editor.enable-direct-edit', (data) => {
      this.setEditables(data.editables);
    });

    this.messenger.listen('composely.editor.cancel-direct-edit', () => {
      this.cancelEdit();
    });

    // Setup event listeners
    this.setupEventListeners();
  }

  /**
   * Enable direct editing functionality
   */
  enable(): void {
    this.enabled = true;
  }

  /**
   * Disable direct editing functionality
   */
  disable(): void {
    this.enabled = false;
    this.cancelEdit();
  }

  /**
   * Set the list of editable properties
   */
  setEditables(editables: DirectEditableProperty[]): void {
    this.editables.clear();

    for (const editable of editables) {
      const existing = this.editables.get(editable.blockType) || [];
      existing.push(editable);
      this.editables.set(editable.blockType, existing);
    }
  }

  /**
   * Check if an element is within an editable property
   */
  private findEditableProperty(element: HTMLElement, blockElement: HTMLElement): DirectEditableProperty | null {
    const blockType = blockElement.dataset.blockType;
    if (!blockType) {
      return null;
    }

    const editablesForType = this.editables.get(blockType);
    if (!editablesForType) {
      return null;
    }

    for (const editable of editablesForType) {
      if (editable.config.selector) {
        // Check if element matches the selector or is a descendant
        const targetElement = blockElement.querySelector(editable.config.selector);
        if (targetElement && (targetElement === element || targetElement.contains(element))) {
          return editable;
        }
      } else {
        // Default: the block element itself is editable
        return editable;
      }
    }

    return null;
  }

  /**
   * Get the editable element based on config
   */
  private getEditableElement(blockElement: HTMLElement, editable: DirectEditableProperty): HTMLElement | null {
    if (editable.config.selector) {
      return blockElement.querySelector(editable.config.selector) as HTMLElement;
    }
    return blockElement;
  }

  /**
   * Setup global event listeners
   */
  private setupEventListeners(): void {
    // Double-click to start editing
    document.addEventListener('dblclick', this.handleDoubleClick.bind(this), { capture: true });

    // Handle input changes
    document.addEventListener('input', this.handleInput.bind(this), { capture: true });

    // Handle blur (end editing)
    document.addEventListener('focusout', this.handleBlur.bind(this), { capture: true });

    // Handle keyboard (Enter/Escape)
    document.addEventListener('keydown', this.handleKeydown.bind(this), { capture: true });
  }

  /**
   * Handle double-click to start editing
   */
  private handleDoubleClick(e: Event): void {
    if (!this.enabled) {
      return;
    }

    const target = e.target as HTMLElement;
    const blockElement = target.closest('[data-block]') as HTMLElement;

    if (!blockElement) {
      return;
    }

    const editable = this.findEditableProperty(target, blockElement);
    if (!editable) {
      return;
    }

    const editableElement = this.getEditableElement(blockElement, editable);
    if (!editableElement) {
      return;
    }

    e.preventDefault();
    e.stopPropagation();

    this.startEdit(blockElement, editableElement, editable);
  }

  /**
   * Start editing an element
   */
  private startEdit(blockElement: HTMLElement, editableElement: HTMLElement, editable: DirectEditableProperty): void {
    // End any existing edit first
    if (this.activeEdit) {
      this.endEdit(false);
    }

    const blockId = blockElement.dataset.block!;
    const originalValue = editableElement.textContent || '';

    // Make element editable
    editableElement.contentEditable = 'true';
    editableElement.focus();

    // Select all text
    const range = document.createRange();
    range.selectNodeContents(editableElement);
    const selection = window.getSelection();
    selection?.removeAllRanges();
    selection?.addRange(range);

    // Apply placeholder if empty
    if (!originalValue && editable.config.placeholder) {
      editableElement.dataset.placeholder = editable.config.placeholder;
    }

    this.activeEdit = {
      blockId,
      propertyId: editable.propertyId,
      element: editableElement,
      originalValue,
    };

    // Notify editor that editing has started
    this.messenger.send('composely.direct-edit.start', {
      blockId,
      propertyId: editable.propertyId,
      initialValue: originalValue,
      rect: editableElement.getBoundingClientRect(),
    });
  }

  /**
   * Handle input changes during editing
   */
  private handleInput(e: Event): void {
    if (!this.activeEdit) {
      return;
    }

    const target = e.target as HTMLElement;
    if (target !== this.activeEdit.element) {
      return;
    }

    const value = target.textContent || '';

    this.messenger.send('composely.direct-edit.change', {
      blockId: this.activeEdit.blockId,
      propertyId: this.activeEdit.propertyId,
      value,
    });
  }

  /**
   * Handle blur (focus out) to end editing
   */
  private handleBlur(e: FocusEvent): void {
    if (!this.activeEdit) {
      return;
    }

    const target = e.target as HTMLElement;
    if (target !== this.activeEdit.element) {
      return;
    }

    // Small delay to allow for click events on toolbar buttons
    setTimeout(() => {
      if (this.activeEdit && this.activeEdit.element === target) {
        this.endEdit(false);
      }
    }, 100);
  }

  /**
   * Handle keyboard events
   */
  private handleKeydown(e: KeyboardEvent): void {
    if (!this.activeEdit) {
      return;
    }

    const target = e.target as HTMLElement;
    if (target !== this.activeEdit.element) {
      return;
    }

    if (e.key === 'Escape') {
      e.preventDefault();
      e.stopPropagation();
      this.cancelEdit();
    } else if (e.key === 'Enter') {
      // Check if multiline is allowed
      const blockElement = target.closest('[data-block]') as HTMLElement;
      if (blockElement) {
        const blockType = blockElement.dataset.blockType;
        const editablesForType = blockType ? this.editables.get(blockType) : null;
        const editable = editablesForType?.find((e) => e.propertyId === this.activeEdit?.propertyId);

        if (!editable?.config.multiline) {
          e.preventDefault();
          e.stopPropagation();
          this.endEdit(false);
        }
      }
    }
  }

  /**
   * End editing and commit changes
   */
  private endEdit(cancelled: boolean): void {
    if (!this.activeEdit) {
      return;
    }

    const { blockId, propertyId, element, originalValue } = this.activeEdit;
    const value = cancelled ? originalValue : element.textContent || '';

    // Restore element state
    element.contentEditable = 'false';
    delete element.dataset.placeholder;

    // If cancelled, restore original value
    if (cancelled) {
      element.textContent = originalValue;
    }

    // Notify editor
    this.messenger.send('composely.direct-edit.end', {
      blockId,
      propertyId,
      value,
      cancelled,
    });

    this.activeEdit = null;
  }

  /**
   * Cancel editing and restore original value
   */
  cancelEdit(): void {
    if (this.activeEdit) {
      this.endEdit(true);
    }
  }

  /**
   * Check if currently editing
   */
  isEditing(): boolean {
    return this.activeEdit !== null;
  }

  /**
   * Get the currently active edit info
   */
  getActiveEdit(): { blockId: string; propertyId: string } | null {
    if (!this.activeEdit) {
      return null;
    }
    return {
      blockId: this.activeEdit.blockId,
      propertyId: this.activeEdit.propertyId,
    };
  }
}
