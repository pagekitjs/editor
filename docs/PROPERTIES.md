# Properties & Fields

Block properties are declared on each `BlockSchema.properties` array and rendered automatically in the right-hand Properties panel whenever a block is selected.

Install and register `@pagekitjs/plugin-common-properties` to enable all 12 built-in field types:

```typescript
import CommonPropertiesPlugin from '@pagekitjs/plugin-common-properties';

const editor = createPagekitEditor({
  plugins: [CommonPropertiesPlugin],
  // ...
});
```

---

## Common Field Attributes

Every `PropertyField` supports:

| Option | Type | Description |
| ------ | ---- | ----------- |
| `id` | `string` | **Required.** Key stored under `block.properties[id]` |
| `type` | `string` | **Required.** Registered field type (`text`, `number`, `range`, `select`, `boolean`, etc.) |
| `label` | `string` | Human-readable label shown beside or above the control |
| `default` | `any` | Default value used when a new block is inserted |
| `info` | `string` | Helper text rendered beneath the field |
| `placeholder` | `string` | Input placeholder text (for text/number/select fields) |
| `group` | `string` | Organizes fields into collapsible accordion sections (e.g. `'Content'`, `'Layout'`, `'Spacing'`) |
| `visibleIf` | `VisibilityRule` | Conditionally show/hide the field based on other property values |
| `responsive` | `boolean` | Enables per-breakpoint values (`_default`, `tablet`, `mobile`, etc.) |

---

## Built-in Field Types

### `text`
Single-line text input (stacked label).

```typescript
{ id: 'title', type: 'text', label: 'Title', placeholder: 'Enter title...', default: 'Welcome' }
```

### `textarea`
Rich/multi-line text editor with formatting toolbar (bold, italic, underline, link).

```typescript
{ id: 'content', type: 'textarea', label: 'Content', default: 'Write something...' }
```

### `number`
Horizontal label-left / input-right numeric field with optional `min`, `max`, `step`, and inline `unit` suffix.

```typescript
{ id: 'columns', type: 'number', label: 'Columns', min: 1, max: 6, step: 1, default: 4 }
{ id: 'gap', type: 'number', label: 'Gap', min: 0, max: 64, unit: 'px', default: 16 }
```

### `range`
Horizontal row combining a dotted-track slider and a synchronized numeric input with optional `unit` suffix.

```typescript
{ id: 'paddingTop', type: 'range', label: 'Top', min: 0, max: 120, step: 4, unit: 'px', default: 48 }
```

### `select` (Dropdown & Segmented Control)
Supports two variants:
- `variant: 'select'` *(default)* — Dropdown with up/down chevron and optional leading SVG icon per option.
- `variant: 'segment'` — Pill segmented control (automatically stacks full-width when there are more than 3 options).

```typescript
{
  id: 'layoutType',
  type: 'select',
  label: 'Type',
  default: 'grid',
  options: [
    { value: 'grid', label: 'Grid' },
    { value: 'carousel', label: 'Carousel' },
  ],
}

{
  id: 'alignment',
  type: 'select',
  variant: 'segment',
  label: 'Alignment',
  default: 'left',
  options: [
    { value: 'left', label: 'Left' },
    { value: 'center', label: 'Center' },
    { value: 'right', label: 'Right' },
  ],
}
```

### `boolean` (Switch & Checkbox)
Supports `variant: 'switch'` *(default)* and `variant: 'checkbox'`.

```typescript
{ id: 'carouselMobile', type: 'boolean', label: 'Carousel on mobile', default: false }
{ id: 'openInNewTab', type: 'boolean', variant: 'checkbox', label: 'Open in new tab', default: false }
```

### `radio`
Vertical radio card list.

```typescript
{
  id: 'fontSize',
  type: 'radio',
  label: 'Font Size',
  default: 'md',
  options: [
    { value: 'sm', label: 'Small' },
    { value: 'md', label: 'Medium' },
    { value: 'lg', label: 'Large' },
  ],
}
```

### `color`
Horizontal swatch + hex input with an interactive RGBA color picker popover, eyedropper, and recent colors.

```typescript
{ id: 'backgroundColor', type: 'color', label: 'Background color', default: '#ffffff' }
```

### `spacing`
Interactive CSS box-model inspector for `margin` and `padding` (`top`, `right`, `bottom`, `left`), side-linking toggle, unit cycler (`px` / `rem` / `%`), arrow-key stepping (`Shift+Arrow` for ±10), and reset.

```typescript
{
  id: 'spacing',
  type: 'spacing',
  label: 'Spacing',
  default: {
    margin: { top: 0, right: 0, bottom: 16, left: 0 },
    padding: { top: 16, right: 16, bottom: 16, left: 16 },
    unit: 'px',
  },
}
```

### `flex`, `align`, `layout`
Visual layout controls for flex child sizing (`grow`/`shrink`/`basis`), 2D box alignment (`horizontal`/`vertical`), and container layout (`direction`/`wrap`/`justify`/`align`/`gap`).

---

## Property Grouping

Add `group` to fields to organize them into collapsible accordion sections in the Properties panel. The first group opens by default.

```typescript
properties: [
  { id: 'title', type: 'text', label: 'Title', group: 'Content' },
  { id: 'paddingTop', type: 'range', label: 'Top', unit: 'px', group: 'Padding' },
  { id: 'paddingBottom', type: 'range', label: 'Bottom', unit: 'px', group: 'Padding' },
]
```

---

## Conditional Visibility (`visibleIf`)

Show or hide fields dynamically based on other property values on the same block.

### Supported Operators
`equals`, `not_equals`, `in`, `not_in`, `contains`, `greater_than`, `less_than`, `truthy`, `falsy`.

### Single Condition & Logic Groups

```typescript
{
  id: 'columns',
  type: 'range',
  label: 'Columns',
  min: 1,
  max: 6,
  visibleIf: { field: 'layoutType', operator: 'equals', value: 'grid' },
},
{
  id: 'autoplaySpeed',
  type: 'number',
  label: 'Autoplay (ms)',
  visibleIf: {
    and: [
      { field: 'layoutType', operator: 'equals', value: 'carousel' },
      { field: 'autoplay', operator: 'truthy' },
    ],
  },
}
```

---

## Responsive Properties

Set `responsive: true` on any field to store breakpoint-specific overrides:

```typescript
{ id: 'padding', type: 'range', label: 'Padding', unit: 'px', responsive: true, default: 40 }
```

Stored value format (`ResponsiveValue<T>`):

```json
{
  "_default": 40,
  "tablet": 28,
  "mobile": 16
}
```

When the user switches device preview in the header (or uses the field's breakpoint icon), Pagekit reads and writes the active breakpoint automatically and offers a one-click reset to `_default`.

---

## Creating Custom Property Fields

Register custom field types with `editor.ui.registerPropertyField`. You can pass either a **Vue 3 component** or a **framework-agnostic DOM render function**.

### Vue 3 Component Example

Use `FieldRow` and `Editor-UI-*` classes from `@pagekitjs/editor/ui` so your custom field matches both light and dark themes automatically:

```vue
<script setup lang="ts">
import { FieldRow } from '@pagekitjs/editor/ui';
import type { PropertyField } from '@pagekitjs/types';

defineProps<{ field: PropertyField }>();
const value = defineModel<string>();
</script>

<template>
  <FieldRow :label="field.label">
    <input v-model="value" type="url" class="Editor-UI-input" placeholder="https://..." />
  </FieldRow>
</template>
```

```typescript
import UrlField from './UrlField.vue';

editor.ui.registerPropertyField({
  type: 'url',
  render: UrlField,
});
```

### Framework-Agnostic Render Function Example

```typescript
editor.ui.registerPropertyField({
  type: 'custom-tag',
  render: ({ field, value, onChange }) => {
    const row = document.createElement('div');
    row.className = 'Editor-UI-field';

    const label = document.createElement('label');
    label.className = 'Editor-UI-field__label';
    label.textContent = field.label || '';

    const control = document.createElement('div');
    control.className = 'Editor-UI-field__control';

    const input = document.createElement('input');
    input.className = 'Editor-UI-input';
    input.value = String(value ?? '');
    input.addEventListener('input', (e) => onChange((e.target as HTMLInputElement).value));

    control.appendChild(input);
    row.append(label, control);
    return row;
  },
});
```

## Inline Editing Metadata

Properties can opt into native preview inline editing directly in the schema:

| Field | Type | Description |
| --- | --- | --- |
| `inline` | `boolean` | Enables double-click editing on matching `[data-edit="<id>"]` elements |
| `multiline` | `boolean` | Allows newlines in plaintext mode (always enabled for `textarea` and `richtext`) |
| `placeholder` | `string` | Placeholder shown when the editable element is empty |

Properties with `type: 'richtext'` edit as sanitized HTML with the optional floating toolbar. See [Real-Time Editing](./REAL_TIME_EDITING.md).

> **Note:** `@pagekitjs/plugin-common-properties` ships 12 sidebar field components (`text`, `textarea`, `boolean`, `select`, `radio`, `range`, `color`, `number`, `flex`, `align`, `layout`, `spacing`) and does **not** include a sidebar `richtext` input component. If you declare `type: 'richtext'`, inline preview editing works out of the box, while the sidebar Properties panel will show `"Unknown field type: richtext"` unless you register a custom `richtext` field via `editor.ui.registerPropertyField`.

## Responsive Override Indicators

When a property has `responsive: true`:

- Every breakpoint with a custom override appears as a clickable chip above the field so you can jump directly to that breakpoint.
- Grouped property accordions show a count badge indicating how many fields in the group are overridden on the active breakpoint.
- A banner at the top of the Properties panel indicates when you are editing a non-default breakpoint.

