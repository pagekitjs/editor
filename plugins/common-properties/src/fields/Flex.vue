<script setup lang="ts">
import { computed } from 'vue';
import type { PropertyField } from '@pagekitjs/types';

export interface FlexContainerValue {
  direction?: 'row' | 'column' | 'row-reverse' | 'column-reverse';
  wrap?: 'nowrap' | 'wrap';
  justify?: 'flex-start' | 'center' | 'flex-end' | 'space-between' | 'space-around' | 'space-evenly';
  align?: 'flex-start' | 'center' | 'flex-end' | 'stretch' | 'baseline';
  gap?: number;
}

export interface FlexChildValue {
  sizing?: 'shrink' | 'grow' | 'stretch' | 'auto';
  alignSelf?: 'auto' | 'flex-start' | 'center' | 'flex-end' | 'stretch';
  grow?: number;
  shrink?: number;
}

interface FlexField extends PropertyField {
  variant?: 'container' | 'child';
}

interface Props {
  field: FlexField;
}

const props = defineProps<Props>();
const model = defineModel<FlexContainerValue | FlexChildValue>();

const variant = computed(() => props.field.variant || 'container');

const containerValue = computed<Required<FlexContainerValue>>(() => {
  const v = (model.value as FlexContainerValue) || {};
  return {
    direction: v.direction || 'row',
    wrap: v.wrap || 'nowrap',
    justify: v.justify || 'flex-start',
    align: v.align || 'stretch',
    gap: typeof v.gap === 'number' ? v.gap : 0,
  };
});

const childValue = computed<Required<FlexChildValue>>(() => {
  const v = (model.value as FlexChildValue) || {};
  return {
    sizing: v.sizing || 'auto',
    alignSelf: v.alignSelf || 'auto',
    grow: typeof v.grow === 'number' ? v.grow : 0,
    shrink: typeof v.shrink === 'number' ? v.shrink : 1,
  };
});

function updateContainer<K extends keyof FlexContainerValue>(key: K, val: FlexContainerValue[K]) {
  model.value = {
    ...containerValue.value,
    [key]: val,
  };
}

function selectChildSizing(sizing: NonNullable<FlexChildValue['sizing']>) {
  const presets: Record<NonNullable<FlexChildValue['sizing']>, Partial<FlexChildValue>> = {
    shrink: { sizing: 'shrink', grow: 0, shrink: 1 },
    grow: { sizing: 'grow', grow: 1, shrink: 1 },
    stretch: { sizing: 'stretch', alignSelf: 'stretch' },
    auto: { sizing: 'auto', grow: 0, shrink: 1, alignSelf: 'auto' },
  };

  model.value = {
    ...childValue.value,
    ...presets[sizing],
  };
}

function updateChild<K extends keyof FlexChildValue>(key: K, val: FlexChildValue[K]) {
  model.value = {
    ...childValue.value,
    [key]: val,
  };
}

function onGapInput(e: Event) {
  const raw = (e.target as HTMLInputElement).value;
  const num = parseFloat(raw);
  updateContainer('gap', isNaN(num) ? 0 : Math.max(0, num));
}
</script>

<template>
  <!-- Flex Child variant (matches visual inspector Flex child align bar) -->
  <div v-if="variant === 'child'" class="flex flex-col gap-2">
    <label v-if="field.label" class="block text-[12px] font-medium text-ui-text-secondary tracking-[0.01em]">
      {{ field.label }}
    </label>

    <div class="grid grid-cols-4 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5">
      <!-- Shrink (inward arrows) -->
      <button
        type="button"
        title="Don't grow (shrink to content)"
        :data-state="childValue.sizing === 'shrink' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="selectChildSizing('shrink')"
      >
        <svg
          class="w-4 h-4"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2.5 10H8M8 10L5.5 7.5M8 10L5.5 12.5" />
          <path d="M17.5 10H12M12 10L14.5 7.5M12 10L14.5 12.5" />
        </svg>
      </button>

      <!-- Grow (expand horizontally between bounds) -->
      <button
        type="button"
        title="Grow to fill space"
        :data-state="childValue.sizing === 'grow' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="selectChildSizing('grow')"
      >
        <svg
          class="w-4 h-4"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M3 5V15M17 5V15" />
          <path d="M6.5 10H13.5M6.5 10L8.5 8M6.5 10L8.5 12M13.5 10L11.5 8M13.5 10L11.5 12" />
        </svg>
      </button>

      <!-- Stretch (expand vertically between bounds) -->
      <button
        type="button"
        title="Stretch cross-axis"
        :data-state="childValue.sizing === 'stretch' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="selectChildSizing('stretch')"
      >
        <svg
          class="w-4 h-4"
          viewBox="0 0 20 20"
          fill="none"
          stroke="currentColor"
          stroke-width="1.6"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M5 3H15M5 17H15" />
          <path d="M10 6.5V13.5M10 6.5L8 8.5M10 6.5L12 8.5M10 13.5L8 11.5M10 13.5L12 11.5" />
        </svg>
      </button>

      <!-- Auto / Custom (ellipsis) -->
      <button
        type="button"
        title="Auto / Custom"
        :data-state="childValue.sizing === 'auto' ? 'checked' : 'unchecked'"
        class="h-8 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_1px_2px_rgba(0,0,0,0.4)]"
        @click="selectChildSizing('auto')"
      >
        <svg class="w-4 h-4" viewBox="0 0 20 20" fill="currentColor">
          <circle cx="5" cy="10" r="1.4" />
          <circle cx="10" cy="10" r="1.4" />
          <circle cx="15" cy="10" r="1.4" />
        </svg>
      </button>
    </div>

    <!-- Custom grow/shrink inputs when auto is active -->
    <div v-if="childValue.sizing === 'auto'" class="grid grid-cols-2 gap-1.5">
      <label
        class="flex items-center h-7 px-2 gap-1.5 rounded-md bg-ui-surface border border-ui-border focus-within:border-ui-focus"
      >
        <span class="text-[11px] text-ui-text-secondary select-none">Grow</span>
        <input
          type="number"
          min="0"
          :value="childValue.grow"
          class="w-full bg-transparent text-[12px] tabular-nums text-right text-ui-text focus:outline-none"
          @input="updateChild('grow', Math.max(0, Number(($event.target as HTMLInputElement).value) || 0))"
        />
      </label>
      <label
        class="flex items-center h-7 px-2 gap-1.5 rounded-md bg-ui-surface border border-ui-border focus-within:border-ui-focus"
      >
        <span class="text-[11px] text-ui-text-secondary select-none">Shrink</span>
        <input
          type="number"
          min="0"
          :value="childValue.shrink"
          class="w-full bg-transparent text-[12px] tabular-nums text-right text-ui-text focus:outline-none"
          @input="updateChild('shrink', Math.max(0, Number(($event.target as HTMLInputElement).value) || 0))"
        />
      </label>
    </div>
  </div>

  <!-- Flex Container variant -->
  <div v-else class="flex flex-col gap-2">
    <label v-if="field.label" class="block text-[12px] font-medium text-ui-text-secondary tracking-[0.01em]">
      {{ field.label }}
    </label>

    <!-- Row 1: Direction + Wrap -->
    <div class="flex items-center gap-1.5">
      <div class="flex-1 grid grid-cols-4 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5">
        <button
          type="button"
          title="Row"
          :data-state="containerValue.direction === 'row' ? 'checked' : 'unchecked'"
          class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @click="updateContainer('direction', 'row')"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M3 8H13M13 8L9.5 4.5M13 8L9.5 11.5" />
          </svg>
        </button>
        <button
          type="button"
          title="Column"
          :data-state="containerValue.direction === 'column' ? 'checked' : 'unchecked'"
          class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @click="updateContainer('direction', 'column')"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M8 3V13M8 13L4.5 9.5M8 13L11.5 9.5" />
          </svg>
        </button>
        <button
          type="button"
          title="Row Reverse"
          :data-state="containerValue.direction === 'row-reverse' ? 'checked' : 'unchecked'"
          class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @click="updateContainer('direction', 'row-reverse')"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M13 8H3M3 8L6.5 4.5M3 8L6.5 11.5" />
          </svg>
        </button>
        <button
          type="button"
          title="Column Reverse"
          :data-state="containerValue.direction === 'column-reverse' ? 'checked' : 'unchecked'"
          class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @click="updateContainer('direction', 'column-reverse')"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
            stroke-linejoin="round"
          >
            <path d="M8 13V3M8 3L4.5 6.5M8 3L11.5 6.5" />
          </svg>
        </button>
      </div>

      <!-- Wrap toggle -->
      <button
        type="button"
        :title="containerValue.wrap === 'wrap' ? 'Wrap: On' : 'Wrap: Off'"
        :data-state="containerValue.wrap === 'wrap' ? 'checked' : 'unchecked'"
        class="h-8 w-9 shrink-0 flex items-center justify-center rounded-md bg-ui-surface border border-ui-border text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:border-ui-interactive data-[state=checked]:text-ui-text"
        @click="updateContainer('wrap', containerValue.wrap === 'wrap' ? 'nowrap' : 'wrap')"
      >
        <svg
          class="w-4 h-4"
          viewBox="0 0 16 16"
          fill="none"
          stroke="currentColor"
          stroke-width="1.5"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2.5 4.5H11C12.4 4.5 13.5 5.6 13.5 7C13.5 8.4 12.4 9.5 11 9.5H6.5" />
          <path d="M8.5 7.5L6.5 9.5L8.5 11.5" />
          <path d="M2.5 12H5" />
        </svg>
      </button>
    </div>

    <!-- Row 2: Justify Content -->
    <div class="grid grid-cols-5 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5">
      <button
        v-for="opt in [
          { value: 'flex-start', title: 'Justify Start' },
          { value: 'center', title: 'Justify Center' },
          { value: 'flex-end', title: 'Justify End' },
          { value: 'space-between', title: 'Space Between' },
          { value: 'space-around', title: 'Space Around' },
        ]"
        :key="opt.value"
        type="button"
        :title="opt.title"
        :data-state="containerValue.justify === opt.value ? 'checked' : 'unchecked'"
        class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
        @click="updateContainer('justify', opt.value as FlexContainerValue['justify'])"
      >
        <svg v-if="opt.value === 'flex-start'" class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
          <rect x="2" y="2.5" width="1.2" height="11" rx="0.5" opacity="0.7" />
          <rect x="4.8" y="4" width="3" height="8" rx="0.8" />
          <rect x="9" y="5.5" width="3" height="5" rx="0.8" />
        </svg>
        <svg v-else-if="opt.value === 'center'" class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
          <rect x="7.4" y="2" width="1.2" height="12" rx="0.5" opacity="0.5" />
          <rect x="3.5" y="4" width="3.2" height="8" rx="0.8" />
          <rect x="9.3" y="5.5" width="3.2" height="5" rx="0.8" />
        </svg>
        <svg v-else-if="opt.value === 'flex-end'" class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
          <rect x="12.8" y="2.5" width="1.2" height="11" rx="0.5" opacity="0.7" />
          <rect x="8.2" y="4" width="3" height="8" rx="0.8" />
          <rect x="4" y="5.5" width="3" height="5" rx="0.8" />
        </svg>
        <svg v-else-if="opt.value === 'space-between'" class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
          <rect x="2" y="2.5" width="1.2" height="11" rx="0.5" opacity="0.7" />
          <rect x="12.8" y="2.5" width="1.2" height="11" rx="0.5" opacity="0.7" />
          <rect x="4.3" y="4.5" width="2.7" height="7" rx="0.8" />
          <rect x="9" y="4.5" width="2.7" height="7" rx="0.8" />
        </svg>
        <svg v-else class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
          <rect x="2" y="2.5" width="1.2" height="11" rx="0.5" opacity="0.45" />
          <rect x="12.8" y="2.5" width="1.2" height="11" rx="0.5" opacity="0.45" />
          <rect x="4.5" y="4.5" width="2.5" height="7" rx="0.8" />
          <rect x="9" y="4.5" width="2.5" height="7" rx="0.8" />
        </svg>
      </button>
    </div>

    <!-- Row 3: Align Items + Gap -->
    <div class="flex items-center gap-1.5">
      <div class="flex-1 grid grid-cols-4 p-0.5 rounded-md bg-ui-surface border border-ui-border gap-0.5">
        <button
          v-for="opt in [
            { value: 'flex-start', title: 'Align Start' },
            { value: 'center', title: 'Align Center' },
            { value: 'flex-end', title: 'Align End' },
            { value: 'stretch', title: 'Stretch' },
          ]"
          :key="opt.value"
          type="button"
          :title="opt.title"
          :data-state="containerValue.align === opt.value ? 'checked' : 'unchecked'"
          class="h-7 flex items-center justify-center rounded-[5px] text-ui-text-secondary hover:text-ui-text transition-all cursor-pointer data-[state=checked]:bg-ui-surface-active data-[state=checked]:text-ui-text"
          @click="updateContainer('align', opt.value as FlexContainerValue['align'])"
        >
          <svg v-if="opt.value === 'flex-start'" class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
            <rect x="2.5" y="2" width="11" height="1.2" rx="0.5" opacity="0.7" />
            <rect x="4" y="4.5" width="3" height="7.5" rx="0.8" />
            <rect x="9" y="4.5" width="3" height="4.5" rx="0.8" />
          </svg>
          <svg v-else-if="opt.value === 'center'" class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
            <rect x="2" y="7.4" width="12" height="1.2" rx="0.5" opacity="0.5" />
            <rect x="4" y="3.5" width="3" height="9" rx="0.8" />
            <rect x="9" y="5" width="3" height="6" rx="0.8" />
          </svg>
          <svg v-else-if="opt.value === 'flex-end'" class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
            <rect x="2.5" y="12.8" width="11" height="1.2" rx="0.5" opacity="0.7" />
            <rect x="4" y="4" width="3" height="7.5" rx="0.8" />
            <rect x="9" y="7" width="3" height="4.5" rx="0.8" />
          </svg>
          <svg v-else class="w-4 h-4" viewBox="0 0 16 16" fill="currentColor">
            <rect x="2.5" y="2" width="11" height="1.2" rx="0.5" opacity="0.7" />
            <rect x="2.5" y="12.8" width="11" height="1.2" rx="0.5" opacity="0.7" />
            <rect x="4.5" y="4.2" width="2.5" height="7.6" rx="0.8" />
            <rect x="9" y="4.2" width="2.5" height="7.6" rx="0.8" />
          </svg>
        </button>
      </div>

      <label
        title="Gap (px)"
        class="w-[72px] shrink-0 flex items-center h-8 px-2 gap-1 rounded-md bg-ui-surface border border-ui-border focus-within:border-ui-focus"
      >
        <span class="text-[11px] text-ui-text-secondary select-none">Gap</span>
        <input
          type="number"
          min="0"
          :value="containerValue.gap"
          class="w-full bg-transparent text-[12px] tabular-nums text-right text-ui-text focus:outline-none"
          @input="onGapInput"
        />
      </label>
    </div>
  </div>
</template>
