// types
export interface BlockProperties {
  [key: string]: any;
}

export type VisibilityOperator =
  'equals' | 'not_equals' | 'in' | 'not_in' | 'contains' | 'greater_than' | 'less_than' | 'truthy' | 'falsy';

export interface VisibilityCondition {
  field: string;
  operator: VisibilityOperator;
  value?: any;
}

export interface VisibilityLogicGroup {
  and?: VisibilityRule[];
  or?: VisibilityRule[];
}

export type VisibilityRule = VisibilityCondition | VisibilityLogicGroup;

// Responsive property value type
export interface ResponsiveValue<T = any> {
  _default: T;
  [deviceId: string]: T;
}

export interface Block {
  type: string;
  id: string;
  name?: string; // Custom display name for the block
  semanticId?: string;
  properties: BlockProperties;
  disabled?: boolean;
  static?: boolean; // Block cannot be moved or removed
  locked?: boolean; // Block is locked in the editor (cannot be moved, edited or deleted)
  repeated?: boolean; // Block is part of a repeating pattern/list
  ghost?: boolean; // Block exists in data but is not rendered in preview (data holder only)
  parentId?: string; // ID of parent block (undefined for top-level blocks)
  children: string[]; // Ordered array of child block IDs
  [key: string]: any; // Additional host-defined data, preserved through copy, paste and presets
}

export interface PropertyField {
  id: string;
  type: string;
  label?: string;
  info?: string;
  default?: any;
  group?: string; // Optional group name for organizing properties in UI
  visibleIf?: VisibilityRule; // Conditional visibility based on other property values
  responsive?: boolean; // Enable breakpoint-specific values for this property
  inline?: boolean; // Enable native inline editing in preview (uses data-edit="<id>")
  multiline?: boolean; // Allow newlines when inline-editing plaintext fields
  placeholder?: string; // Placeholder shown when an inline-editable field is empty
  [key: string]: any;
}

export interface BlockStructure extends Omit<Block, 'children' | 'parentId' | 'id'> {
  id?: string;
  children?: BlockStructure[];
}

export interface BlockPreset {
  name: string;
  properties?: Record<string, any>;
  children?: BlockStructure[];
  icon?: string;
  category?: string;
  description?: string;
  previewImageUrl?: string;
}

export interface BlockSchema {
  type: string;
  properties: PropertyField[];
  accepts?: string[];
  rejects?: string[]; // Patterns removed from what accepts allows. Has no effect without accepts. Applies to private blocks too.
  presets?: BlockPreset[];
  private?: boolean; // Private blocks can only be children if explicitly listed in parent's accepts array
  meta?: Record<string, any>; // UI-specific metadata for editors
}

export interface Region {
  id?: string; // Optional unique identifier (falls back to name if not provided)
  name: string; // Display label
  blocks: string[]; // Array of block IDs in this region
}

export interface Page {
  blocks: Record<string, Block>; // all blocks flatened by ID
  regions: Region[];
}

export interface MoveInstruction {
  toRegion?: string;
  toParent?: string;
  toIndex: number;
}

export interface BlockPosition {
  parentId?: string;
  regionId?: string;
  afterId?: string;
  beforeId?: string;
}

export interface UpdatesEvent {
  blocks: Record<string, Block>;
  regions: Region[];
  changes: {
    added: string[];
    updated: string[];
    removed: string[];
    moved: Record<string, MoveInstruction>;
    positions?: Record<string, BlockPosition>;
  };
}
// Direct Edit Types
export type DirectEditFormat = 'text' | 'html';

export type DirectEditCommand = 'bold' | 'italic' | 'underline' | 'link' | 'clear';

export interface SerializableRect {
  top: number;
  left: number;
  right: number;
  bottom: number;
  width: number;
  height: number;
}

export interface DirectEditFieldMeta {
  format: DirectEditFormat;
  multiline?: boolean;
  placeholder?: string;
}

export type DirectEditFieldMap = Record<string, Record<string, DirectEditFieldMeta>>;

// Accessibility Check Types
export type AccessibilitySeverity = 'error' | 'warning';

export interface AccessibilityIssue {
  id: string;
  blockId: string;
  rule: 'missing-alt' | 'heading-order' | 'empty-control' | 'low-contrast';
  severity: AccessibilitySeverity;
  message: string;
  snippet?: string;
}

// Context Menu Types
export interface ContextMenuItem {
  id: string;
  label: string;
  icon?: any; // HTML/SVG string, emoji/text, or UI framework component (e.g. Vue component)
  shortcut?: string;
  order?: number; // Sort order (lower appears first; defaults to 0)
  disabled?: boolean;
  hidden?: boolean; // Hide item from menu when true
  separator?: boolean;
  children?: ContextMenuItem[];
  action?: () => void;
}

export interface ContextMenuContext {
  blockId: string;
  blockType: string;
  position: { x: number; y: number };
}

export interface ContextMenuProvider {
  id: string;
  getItems: (context: ContextMenuContext) => ContextMenuItem[];
}

export interface WindowMessages {
  'pagekit.preview.ready': {};

  'pagekit.preview.page-data': {
    pageData: Page;
  };

  'pagekit.editor.updates': UpdatesEvent;
  'updates.effects': UpdatesEvent & {
    effects?: {
      html?: Record<string, string>;
      css?: string[];
      js?: string[];
      moved?: Record<string, MoveInstruction>;
    };
  };

  'pagekit.inspector.enable': void;
  'pagekit.inspector.disable': void;
  'pagekit.editor.select-block': { blockId: string };
  'pagekit.editor.deselect-block': void;
  'pagekit.preview.click': void;
  'pagekit.preview.block-leave': void;
  'pagekit.preview.block-hover': {
    blockId: string;
    blockRect: DOMRect;
    parentRect?: DOMRect;
    scrollTop: number;
    scrollLeft: number;
    parentFlexDirection: 'row' | 'column';
  };
  'pagekit.preview.block-select': {
    blockId: string;
    blockRect: DOMRect;
    scrollTop: number;
    scrollLeft: number;
  };
  'pagekit.preview.update-selected-block': {
    blockId: string;
    blockRect: DOMRect;
    scrollTop: number;
    scrollLeft: number;
  };
  'pagekit.inspector.overlay-button-enter': { blockId: string };
  'pagekit.inspector.overlay-button-leave': { blockId: string };

  // Direct Edit Messages (Preview → Editor)
  'pagekit.direct-edit.start': {
    blockId: string;
    propertyId: string;
    value: string;
    format: DirectEditFormat;
    rect: SerializableRect;
  };
  'pagekit.direct-edit.change': {
    blockId: string;
    propertyId: string;
    value: string;
    format: DirectEditFormat;
  };
  'pagekit.direct-edit.end': {
    blockId: string;
    propertyId: string;
    value: string;
    format: DirectEditFormat;
    cancelled: boolean;
  };

  // Direct Edit Messages (Editor → Preview)
  'pagekit.editor.set-editable-fields': {
    fields: DirectEditFieldMap;
  };
  'pagekit.editor.direct-edit-command': {
    command: DirectEditCommand;
    url?: string;
  };
  'pagekit.editor.cancel-direct-edit': void;

  // Accessibility Scan Messages (Editor ↔ Preview)
  'pagekit.preview.a11y-scan': void;
  'pagekit.preview.a11y-report': {
    issues: AccessibilityIssue[];
  };

  // Context Menu Messages (Preview → Editor)
  'pagekit.context-menu.request': {
    blockId: string;
    blockType: string;
    position: { x: number; y: number };
  };

  // Context Menu Messages (Editor → Preview)
  'pagekit.context-menu.close': void;

  // Keyboard Shortcut Forwarding (Editor ↔ Preview)
  'pagekit.editor.shortcuts': {
    shortcuts: Array<{ key: string; allowInInput?: boolean }>;
  };
  'pagekit.preview.keydown': {
    key: string;
    code: string;
    ctrlKey: boolean;
    metaKey: boolean;
    shiftKey: boolean;
    altKey: boolean;
    inInput: boolean;
  };
}
