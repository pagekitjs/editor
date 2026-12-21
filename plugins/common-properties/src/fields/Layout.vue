<script setup lang="ts">
import { computed } from 'vue';
import type { PropertyField } from '@pagekitjs/types';

export interface LayoutValue {
  display?: 'block' | 'flex' | 'grid' | 'inline-block' | 'none';
  direction?: 'row' | 'column';
  horizontal?: 'left' | 'center' | 'right';
  vertical?: 'top' | 'center' | 'bottom';
  columns?: number;
  gap?: number;
}

interface Props {
  field: PropertyField;
}

defineProps<Props>();
const model = defineModel<LayoutValue>();

const val = computed<Required<LayoutValue>>(() => ({
  display: model.value?.display || 'flex',
  direction: model.value?.direction || 'row',
  horizontal: model.value?.horizontal || 'left',
  vertical: model.value?.vertical || 'top',
  columns: typeof model.value?.columns === 'number' ? model.value.columns : 3,
  gap: typeof model.value?.gap === 'number' ? model.value.gap : 16,
}));

function update<K extends keyof LayoutValue>(key: K, next: LayoutValue[K]) {
  model.value = {
    ...val.value,
    [key]: next,
  };
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <label v-if="field.label" class="block text-[14px] font-medium text-ui-text-secondary tracking-[0.01em]">
      {{ field.label }}
    </label>

    <!-- Display mode bar -->
    <div class="grid grid-cols-4 p-0.5 rounded-md bg-ui-surface-muted border border-ui-border gap-0.5">
      <button
        v-for="mode in [
          { id: 'block', label: 'Block' },
          { id: 'flex', label: 'Flex' },
          { id: 'grid', label: 'Grid' },
          { id: 'none', label: 'Hide' },
        ]"
        :key="mode.id"
        type="button"
        :data-state="val.display === mode.id ? 'checked' : 'unchecked'"
        class="h-7 px-1.5 rounded-[5px] text-[11.5px] font-medium text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.35)]"
        @click="update('display', mode.id as LayoutValue['display'])"
      >
        {{ mode.label }}
      </button>
    </div>

    <!-- 6-icon alignment bar (matches visual inspector Layout strip) -->
    <div
      v-if="val.display === 'flex' || val.display === 'grid'"
      class="grid grid-cols-6 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5"
    >
      <button
        type="button"
        title="Align Left"
        :data-state="val.horizontal === 'left' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
        @click="update('horizontal', 'left')"
      >
        <svg class="w-4 h-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="3" y="3" width="1.5" height="12" rx="0.6" />
          <rect x="6" y="5" width="9" height="2.4" rx="0.7" />
          <rect x="6" y="9.5" width="5.5" height="2.4" rx="0.7" />
        </svg>
      </button>

      <button
        type="button"
        title="Center Horizontally"
        :data-state="val.horizontal === 'center' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
        @click="update('horizontal', 'center')"
      >
        <svg class="w-4 h-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="8.25" y="2.5" width="1.5" height="13" rx="0.6" />
          <rect x="4" y="5" width="10" height="2.4" rx="0.7" />
          <rect x="5.75" y="9.5" width="6.5" height="2.4" rx="0.7" />
        </svg>
      </button>

      <button
        type="button"
        title="Align Right"
        :data-state="val.horizontal === 'right' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
        @click="update('horizontal', 'right')"
      >
        <svg class="w-4 h-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="13.5" y="3" width="1.5" height="12" rx="0.6" />
          <rect x="3" y="5" width="9" height="2.4" rx="0.7" />
          <rect x="6.5" y="9.5" width="5.5" height="2.4" rx="0.7" />
        </svg>
      </button>

      <button
        type="button"
        title="Align Bottom"
        :data-state="val.vertical === 'bottom' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
        @click="update('vertical', 'bottom')"
      >
        <svg class="w-4 h-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="3" y="13.5" width="12" height="1.5" rx="0.6" />
          <rect x="5" y="3.5" width="2.4" height="8.5" rx="0.7" />
          <rect x="9.5" y="6.5" width="2.4" height="5.5" rx="0.7" />
        </svg>
      </button>

      <button
        type="button"
        title="Center Vertically"
        :data-state="val.vertical === 'center' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
        @click="update('vertical', 'center')"
      >
        <svg class="w-4 h-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="2.5" y="8.25" width="13" height="1.5" rx="0.6" />
          <rect x="5" y="4" width="2.4" height="10" rx="0.7" />
          <rect x="9.5" y="5.75" width="2.4" height="6.5" rx="0.7" />
        </svg>
      </button>

      <button
        type="button"
        title="Align Top"
        :data-state="val.vertical === 'top' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
        @click="update('vertical', 'top')"
      >
        <svg class="w-4 h-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="3" y="3" width="12" height="1.5" rx="0.6" />
          <rect x="5" y="6" width="2.4" height="8.5" rx="0.7" />
          <rect x="9.5" y="6" width="2.4" height="5.5" rx="0.7" />
        </svg>
      </button>
    </div>

    <!-- Contextual Flex / Grid row -->
    <div v-if="val.display === 'flex'" class="grid grid-cols-2 gap-1.5">
      <div class="grid grid-cols-2 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5">
        <button
          type="button"
          title="Horizontal Row"
          :data-state="val.direction === 'row' ? 'checked' : 'unchecked'"
          class="h-7 flex items-center justify-center gap-1 rounded-sm text-[11.5px] text-ui-text-secondary hover:text-ui-text cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @click="update('direction', 'row')"
        >
          Row
        </button>
        <button
          type="button"
          title="Vertical Column"
          :data-state="val.direction === 'column' ? 'checked' : 'unchecked'"
          class="h-7 flex items-center justify-center gap-1 rounded-sm text-[11.5px] text-ui-text-secondary hover:text-ui-text cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @click="update('direction', 'column')"
        >
          Col
        </button>
      </div>

      <label
        class="flex items-center h-8 px-2.5 gap-1.5 rounded-md bg-ui-surface border border-ui-border focus-within:border-ui-focus"
      >
        <span class="text-[11px] text-ui-text-secondary select-none">Gap</span>
        <input
          type="number"
          min="0"
          :value="val.gap"
          class="w-full bg-transparent text-[12px] tabular-nums text-right text-ui-text focus:outline-none"
          @input="update('gap', Math.max(0, Number(($event.target as HTMLInputElement).value) || 0))"
        />
        <span class="text-[10.5px] text-ui-text-disabled select-none">px</span>
      </label>
    </div>

    <div v-else-if="val.display === 'grid'" class="grid grid-cols-2 gap-1.5">
      <label
        class="flex items-center h-8 px-2.5 gap-1.5 rounded-md bg-ui-surface border border-ui-border focus-within:border-ui-focus"
      >
        <span class="text-[11px] text-ui-text-secondary select-none">Cols</span>
        <input
          type="number"
          min="1"
          max="12"
          :value="val.columns"
          class="w-full bg-transparent text-[12px] tabular-nums text-right text-ui-text focus:outline-none"
          @input="update('columns', Math.min(12, Math.max(1, Number(($event.target as HTMLInputElement).value) || 1)))"
        />
      </label>

      <label
        class="flex items-center h-8 px-2.5 gap-1.5 rounded-md bg-ui-surface border border-ui-border focus-within:border-ui-focus"
      >
        <span class="text-[11px] text-ui-text-secondary select-none">Gap</span>
        <input
          type="number"
          min="0"
          :value="val.gap"
          class="w-full bg-transparent text-[12px] tabular-nums text-right text-ui-text focus:outline-none"
          @input="update('gap', Math.max(0, Number(($event.target as HTMLInputElement).value) || 0))"
        />
        <span class="text-[10.5px] text-ui-text-disabled select-none">px</span>
      </label>
    </div>
  </div>
</template>
