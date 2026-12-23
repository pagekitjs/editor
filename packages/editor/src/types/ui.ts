import { ComposeEditor } from './../editor';
import type { PropertyField } from '@pagekitjs/types';
import type { Component } from 'vue';

export interface UiRenderFunctionContext {
  editor: ComposeEditor;
}

export type UiRenderFunction = Component | string | ((context: UiRenderFunctionContext) => HTMLElement);

export interface SidebarPanel {
  id?: string;
  title: string;
  render: UiRenderFunction;
  icon?: UiRenderFunction;
  order?: number;
}

export interface HeaderActionButtonClickContext {
  toggleLoading: () => void;
  editor: ComposeEditor;
}

export type EditorTheme = 'light' | 'dark';

export interface SaveMenuItem {
  id: string;
  label: string;
  shortcut?: string;
  danger?: boolean;
  onClick: (context: UiRenderFunctionContext) => void | Promise<void>;
}

export interface HeaderActionButton {
  text: string;
  variant?:
    | 'default'
    | 'primary'
    | 'destructive'
    | 'critical'
    | 'secondary'
    | 'plain'
    | 'tertiary'
    | 'accent'
    | 'none'
    | 'subtle';
  onClick: (event: MouseEvent, context: HeaderActionButtonClickContext) => void;
  loading?: boolean;
  size?: 'md' | 'full' | 'sm' | 'lg';
}

export interface HeaderAction {
  id?: string;
  slot: 'left' | 'center' | 'right';
  render?: UiRenderFunction;
  button?: HeaderActionButton;
  onClick?: (event: MouseEvent, context: HeaderActionButtonClickContext) => void;
  order?: number;
}

export interface ConfigurationPanel {
  id?: string;
  title: string;
  icon?: UiRenderFunction;
  render: UiRenderFunction;
  order?: number;
}

export interface ModalConfig {
  id?: string;
  title?: string;
  render: UiRenderFunction;
  size?: 'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '4xl' | '6xl' | 'full';
}

export interface KeyboardShortcut {
  key: string;
  handler: (context: UiRenderFunctionContext) => void;
  description?: string;
  allowInInput?: boolean;
}

export interface FieldRenderProps {
  field: PropertyField;
  value: unknown;
  onChange: (value: unknown) => void;
  onBlur?: () => void;
}

export interface PropertyFieldConfig {
  type: string;
  render: string | Component | ((props: FieldRenderProps) => HTMLElement);
}

export interface ToastSettings {
  colorScheme: 'light' | 'dark';
  position: 'top-start' | 'top' | 'top-end' | 'bottom-start' | 'bottom' | 'bottom-end';
}

export interface DropdownItem {
  id?: string;
  value: string;
  label: string;
  icon?: Component | string;
  hasSubmenu?: boolean;
  badge?: string;
  disabled?: boolean;
  danger?: boolean;
  onClick?: () => void;
}

export interface DropdownGroup {
  id?: string;
  label?: string;
  items: DropdownItem[];
}
