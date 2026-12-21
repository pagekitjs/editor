<script setup lang="ts">
import { computed, ref } from 'vue';
import type { PropertyField } from '@pagekitjs/types';

export interface BoxSides {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface SpacingValue {
  margin?: Partial<BoxSides>;
  padding?: Partial<BoxSides>;
  unit?: 'px' | 'rem' | '%';
}

interface Props {
  field: PropertyField;
}

defineProps<Props>();
const model = defineModel<SpacingValue>();

const linked = ref(false);

const normalized = computed<{ margin: BoxSides; padding: BoxSides; unit: 'px' | 'rem' | '%' }>(() => ({
  margin: {
    top: model.value?.margin?.top ?? 0,
    right: model.value?.margin?.right ?? 0,
    bottom: model.value?.margin?.bottom ?? 0,
    left: model.value?.margin?.left ?? 0,
  },
  padding: {
    top: model.value?.padding?.top ?? 0,
    right: model.value?.padding?.right ?? 0,
    bottom: model.value?.padding?.bottom ?? 0,
    left: model.value?.padding?.left ?? 0,
  },
  unit: model.value?.unit || 'px',
}));

const hasNonZero = computed(() => {
  const { margin, padding } = normalized.value;
  return (
    margin.top !== 0 ||
    margin.right !== 0 ||
    margin.bottom !== 0 ||
    margin.left !== 0 ||
    padding.top !== 0 ||
    padding.right !== 0 ||
    padding.bottom !== 0 ||
    padding.left !== 0
  );
});

function setSide(layer: 'margin' | 'padding', side: keyof BoxSides, raw: string) {
  const parsed = parseFloat(raw);
  const num = isNaN(parsed) ? 0 : layer === 'padding' ? Math.max(0, parsed) : parsed;

  const updatedLayer: BoxSides = linked.value
    ? { top: num, right: num, bottom: num, left: num }
    : { ...normalized.value[layer], [side]: num };

  model.value = {
    ...normalized.value,
    [layer]: updatedLayer,
  };
}

function handleKeydown(layer: 'margin' | 'padding', side: keyof BoxSides, e: KeyboardEvent) {
  if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
  e.preventDefault();
  const delta = (e.key === 'ArrowUp' ? 1 : -1) * (e.shiftKey ? 10 : 1);
  const current = normalized.value[layer][side];
  setSide(layer, side, String(current + delta));
}

function cycleUnit() {
  const units: Array<'px' | 'rem' | '%'> = ['px', 'rem', '%'];
  const idx = units.indexOf(normalized.value.unit);
  model.value = {
    ...normalized.value,
    unit: units[(idx + 1) % units.length],
  };
}

function resetAll() {
  model.value = {
    margin: { top: 0, right: 0, bottom: 0, left: 0 },
    padding: { top: 0, right: 0, bottom: 0, left: 0 },
    unit: normalized.value.unit,
  };
}
</script>

<template>
  <div class="flex flex-col gap-2">
    <!-- Header row: Label + Unit / Link / Reset -->
    <div class="flex items-center justify-between gap-2">
      <label v-if="field.label" class="Editor-UI-field__label flex-none!">
        {{ field.label }}
      </label>

      <div class="flex items-center gap-1 ml-auto">
        <button
          v-if="hasNonZero"
          type="button"
          title="Reset spacing"
          class="h-6 px-2 rounded-md text-xs font-medium text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover transition-colors cursor-pointer"
          @click="resetAll"
        >
          Reset
        </button>
        <button
          type="button"
          :title="linked ? 'Linked sides (click to unlink)' : 'Unlinked sides (click to link all 4)'"
          :data-state="linked ? 'checked' : 'unchecked'"
          class="h-6 w-6 flex items-center justify-center rounded-md text-ui-text-secondary hover:text-ui-text hover:bg-ui-surface-hover data-[state=checked]:text-ui-interactive data-[state=checked]:bg-ui-interactive/12 transition-colors cursor-pointer"
          @click="linked = !linked"
        >
          <svg
            class="w-3.5 h-3.5"
            viewBox="0 0 16 16"
            fill="none"
            stroke="currentColor"
            stroke-width="1.6"
            stroke-linecap="round"
          >
            <path d="M6.5 9.5L9.5 6.5" />
            <path
              d="M5.5 11.5L4.2 12.8C3.2 13.8 1.6 13.8 0.7 12.8C-0.2 11.9 -0.2 10.3 0.7 9.4L2.5 7.6"
              transform="translate(1.5 -0.5)"
            />
            <path
              d="M9.5 3.5L11.3 1.7C12.2 0.8 13.8 0.8 14.7 1.7C15.6 2.6 15.6 4.2 14.7 5.1L13.4 6.4"
              transform="translate(-0.5 0.5)"
            />
          </svg>
        </button>
        <button
          type="button"
          title="Click to cycle unit (px / rem / %)"
          class="h-6 px-2 rounded-md bg-ui-surface border border-ui-border text-xs font-mono text-ui-text-secondary hover:text-ui-text hover:border-ui-border-strong transition-colors cursor-pointer"
          @click="cycleUnit"
        >
          {{ normalized.unit }}
        </button>
      </div>
    </div>

    <!-- Visual Box Model Control (token-driven light & dark compatible) -->
    <div
      class="relative rounded-lg overflow-hidden border border-ui-border select-none"
      style="min-height: 146px; background: var(--editor-ui-color-spacing-margin)"
    >
      <!-- Beveled margin facets driven by CSS variables -->
      <svg class="absolute inset-0 w-full h-full pointer-events-none" preserveAspectRatio="none" viewBox="0 0 240 146">
        <polygon points="0,0 240,0 202,32 38,32" style="fill: var(--editor-ui-color-spacing-margin)" />
        <polygon points="38,114 202,114 240,146 0,146" style="fill: var(--editor-ui-color-spacing-margin)" />
        <polygon points="0,0 38,32 38,114 0,146" style="fill: var(--editor-ui-color-spacing-margin-side)" />
        <polygon points="240,0 240,146 202,114 202,32" style="fill: var(--editor-ui-color-spacing-margin-side)" />
        <line x1="0" y1="0" x2="38" y2="32" style="stroke: var(--editor-ui-color-border)" stroke-width="0.75" />
        <line x1="240" y1="0" x2="202" y2="32" style="stroke: var(--editor-ui-color-border)" stroke-width="0.75" />
        <line x1="0" y1="146" x2="38" y2="114" style="stroke: var(--editor-ui-color-border)" stroke-width="0.75" />
        <line x1="240" y1="146" x2="202" y2="114" style="stroke: var(--editor-ui-color-border)" stroke-width="0.75" />
      </svg>

      <!-- Subtle Margin corner badge -->
      <span
        class="absolute top-1 left-2 text-[9px] font-semibold uppercase tracking-wider text-ui-text-secondary pointer-events-none"
      >
        M
      </span>

      <!-- Outer grid: Margin top / left / center(Padding) / right / bottom -->
      <div class="relative z-10 grid grid-cols-[40px_1fr_40px] grid-rows-[32px_1fr_32px] min-h-36.5">
        <!-- Margin Top -->
        <div class="col-start-2 row-start-1 flex items-center justify-center">
          <input
            type="text"
            inputmode="numeric"
            aria-label="Margin top"
            :value="normalized.margin.top"
            class="w-12 h-6 text-center bg-transparent rounded-md text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
            @change="setSide('margin', 'top', ($event.target as HTMLInputElement).value)"
            @keydown="handleKeydown('margin', 'top', $event)"
          />
        </div>

        <!-- Margin Left -->
        <div class="col-start-1 row-start-2 flex items-center justify-center">
          <input
            type="text"
            inputmode="numeric"
            aria-label="Margin left"
            :value="normalized.margin.left"
            class="w-8 h-6 text-center bg-transparent rounded-md text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
            @change="setSide('margin', 'left', ($event.target as HTMLInputElement).value)"
            @keydown="handleKeydown('margin', 'left', $event)"
          />
        </div>

        <!-- Inner Padding Box -->
        <div
          class="col-start-2 row-start-2 relative rounded-md border border-ui-border grid grid-cols-[32px_1fr_32px] grid-rows-[26px_1fr_26px]"
          style="background: var(--editor-ui-color-spacing-padding); box-shadow: var(--editor-ui-shadow-xs)"
        >
          <span
            class="absolute top-0.5 left-1.5 text-[8.5px] font-semibold uppercase tracking-wider text-ui-text-secondary pointer-events-none"
          >
            P
          </span>

          <!-- Padding Top -->
          <div class="col-start-2 row-start-1 flex items-center justify-center">
            <input
              type="text"
              inputmode="numeric"
              aria-label="Padding top"
              :value="normalized.padding.top"
              class="w-11 h-5 text-center bg-transparent rounded text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface-hover focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
              @change="setSide('padding', 'top', ($event.target as HTMLInputElement).value)"
              @keydown="handleKeydown('padding', 'top', $event)"
            />
          </div>

          <!-- Padding Left -->
          <div class="col-start-1 row-start-2 flex items-center justify-center">
            <input
              type="text"
              inputmode="numeric"
              aria-label="Padding left"
              :value="normalized.padding.left"
              class="w-7 h-5 text-center bg-transparent rounded text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface-hover focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
              @change="setSide('padding', 'left', ($event.target as HTMLInputElement).value)"
              @keydown="handleKeydown('padding', 'left', $event)"
            />
          </div>

          <!-- Center Content Indicator -->
          <div class="col-start-2 row-start-2 flex items-center justify-center px-1.5">
            <div
              class="w-full h-3.5 rounded-sm border border-ui-border"
              style="background: var(--editor-ui-color-spacing-content)"
            />
          </div>

          <!-- Padding Right -->
          <div class="col-start-3 row-start-2 flex items-center justify-center">
            <input
              type="text"
              inputmode="numeric"
              aria-label="Padding right"
              :value="normalized.padding.right"
              class="w-7 h-5 text-center bg-transparent rounded text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface-hover focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
              @change="setSide('padding', 'right', ($event.target as HTMLInputElement).value)"
              @keydown="handleKeydown('padding', 'right', $event)"
            />
          </div>

          <!-- Padding Bottom -->
          <div class="col-start-2 row-start-3 flex items-center justify-center">
            <input
              type="text"
              inputmode="numeric"
              aria-label="Padding bottom"
              :value="normalized.padding.bottom"
              class="w-11 h-5 text-center bg-transparent rounded text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface-hover focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
              @change="setSide('padding', 'bottom', ($event.target as HTMLInputElement).value)"
              @keydown="handleKeydown('padding', 'bottom', $event)"
            />
          </div>
        </div>

        <!-- Margin Right -->
        <div class="col-start-3 row-start-2 flex items-center justify-center">
          <input
            type="text"
            inputmode="numeric"
            aria-label="Margin right"
            :value="normalized.margin.right"
            class="w-8 h-6 text-center bg-transparent rounded-md text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
            @change="setSide('margin', 'right', ($event.target as HTMLInputElement).value)"
            @keydown="handleKeydown('margin', 'right', $event)"
          />
        </div>

        <!-- Margin Bottom -->
        <div class="col-start-2 row-start-3 flex items-center justify-center">
          <input
            type="text"
            inputmode="numeric"
            aria-label="Margin bottom"
            :value="normalized.margin.bottom"
            class="w-12 h-6 text-center bg-transparent rounded-md text-xs font-medium tabular-nums text-ui-text hover:bg-ui-surface focus:bg-ui-surface focus:outline-none focus:ring-1 focus:ring-ui-focus transition-colors"
            @change="setSide('margin', 'bottom', ($event.target as HTMLInputElement).value)"
            @keydown="handleKeydown('margin', 'bottom', $event)"
          />
        </div>
      </div>
    </div>
  </div>
</template>
