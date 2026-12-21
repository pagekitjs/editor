<script setup lang="ts">
import { computed } from 'vue';
import type { PropertyField } from '@pagekitjs/types';

export type TextAlignValue = 'left' | 'center' | 'right' | 'justify';

export interface BoxAlignValue {
  horizontal?: 'left' | 'center' | 'right';
  vertical?: 'top' | 'center' | 'bottom';
}

interface AlignField extends PropertyField {
  variant?: 'text' | 'box';
}

interface Props {
  field: AlignField;
}

const props = defineProps<Props>();
const model = defineModel<TextAlignValue | BoxAlignValue>();

const variant = computed(() => props.field.variant || 'text');

const textAlign = computed<TextAlignValue>(() => (typeof model.value === 'string' ? model.value : 'left'));

const boxAlign = computed<Required<BoxAlignValue>>(() => {
  const v = typeof model.value === 'object' && model.value !== null ? model.value : {};
  return {
    horizontal: v.horizontal || 'left',
    vertical: v.vertical || 'top',
  };
});

function setHorizontal(horizontal: NonNullable<BoxAlignValue['horizontal']>) {
  model.value = {
    ...boxAlign.value,
    horizontal,
  };
}

function setVertical(vertical: NonNullable<BoxAlignValue['vertical']>) {
  model.value = {
    ...boxAlign.value,
    vertical,
  };
}
</script>

<template>
  <!-- Box / Layout 6-icon alignment bar (Left, Center H, Right, Top, Center V, Bottom) -->
  <div v-if="variant === 'box'" class="flex flex-col gap-1.5">
    <label v-if="field.label" class="block text-[12px] font-medium text-ui-text-secondary tracking-[0.01em]">
      {{ field.label }}
    </label>

    <div class="grid grid-cols-6 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5">
      <!-- Align Left -->
      <button
        type="button"
        title="Align Left"
        :data-state="boxAlign.horizontal === 'left' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="setHorizontal('left')"
      >
        <svg class="size-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="3" y="3" width="1.5" height="12" rx="0.6" />
          <rect x="6" y="5" width="9" height="2.4" rx="0.7" />
          <rect x="6" y="9.5" width="5.5" height="2.4" rx="0.7" />
        </svg>
      </button>

      <!-- Align Horizontal Center -->
      <button
        type="button"
        title="Align Center Horizontally"
        :data-state="boxAlign.horizontal === 'center' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="setHorizontal('center')"
      >
        <svg class="size-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="8.25" y="2.5" width="1.5" height="13" rx="0.6" />
          <rect x="4" y="5" width="10" height="2.4" rx="0.7" />
          <rect x="5.75" y="9.5" width="6.5" height="2.4" rx="0.7" />
        </svg>
      </button>

      <!-- Align Right -->
      <button
        type="button"
        title="Align Right"
        :data-state="boxAlign.horizontal === 'right' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="setHorizontal('right')"
      >
        <svg class="size-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="13.5" y="3" width="1.5" height="12" rx="0.6" />
          <rect x="3" y="5" width="9" height="2.4" rx="0.7" />
          <rect x="6.5" y="9.5" width="5.5" height="2.4" rx="0.7" />
        </svg>
      </button>

      <!-- Align Bottom -->
      <button
        type="button"
        title="Align Bottom"
        :data-state="boxAlign.vertical === 'bottom' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="setVertical('bottom')"
      >
        <svg class="size-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="3" y="13.5" width="12" height="1.5" rx="0.6" />
          <rect x="5" y="3.5" width="2.4" height="8.5" rx="0.7" />
          <rect x="9.5" y="6.5" width="2.4" height="5.5" rx="0.7" />
        </svg>
      </button>

      <!-- Align Vertical Center -->
      <button
        type="button"
        title="Align Center Vertically"
        :data-state="boxAlign.vertical === 'center' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="setVertical('center')"
      >
        <svg class="size-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="2.5" y="8.25" width="13" height="1.5" rx="0.6" />
          <rect x="5" y="4" width="2.4" height="10" rx="0.7" />
          <rect x="9.5" y="5.75" width="2.4" height="6.5" rx="0.7" />
        </svg>
      </button>

      <!-- Align Top -->
      <button
        type="button"
        title="Align Top"
        :data-state="boxAlign.vertical === 'top' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="setVertical('top')"
      >
        <svg class="size-4" viewBox="0 0 18 18" fill="currentColor">
          <rect x="3" y="3" width="12" height="1.5" rx="0.6" />
          <rect x="5" y="6" width="2.4" height="8.5" rx="0.7" />
          <rect x="9.5" y="6" width="2.4" height="5.5" rx="0.7" />
        </svg>
      </button>
    </div>
  </div>

  <!-- Text Alignment 4-icon bar (Left, Center, Right, Justify) -->
  <div v-else class="flex flex-col gap-1.5">
    <label v-if="field.label" class="block text-[12px] font-medium text-ui-text-secondary tracking-[0.01em]">
      {{ field.label }}
    </label>

    <div class="grid grid-cols-4 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5">
      <button
        type="button"
        title="Align Left"
        :data-state="textAlign === 'left' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="model = 'left'"
      >
        <svg
          class="size-4"
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <path d="M3 4.5H15M3 7.5H11M3 10.5H15M3 13.5H11" />
        </svg>
      </button>

      <button
        type="button"
        title="Align Center"
        :data-state="textAlign === 'center' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="model = 'center'"
      >
        <svg
          class="size-4"
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <path d="M3 4.5H15M5 7.5H13M3 10.5H15M5 13.5H13" />
        </svg>
      </button>

      <button
        type="button"
        title="Align Right"
        :data-state="textAlign === 'right' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="model = 'right'"
      >
        <svg
          class="size-4"
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <path d="M3 4.5H15M7 7.5H15M3 10.5H15M7 13.5H15" />
        </svg>
      </button>

      <button
        type="button"
        title="Justify"
        :data-state="textAlign === 'justify' ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="model = 'justify'"
      >
        <svg
          class="size-4"
          viewBox="0 0 18 18"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
        >
          <path d="M3 4.5H15M3 7.5H15M3 10.5H15M3 13.5H15" />
        </svg>
      </button>
    </div>
  </div>
</template>
