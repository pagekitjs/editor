<script setup lang="ts">
import { computed } from 'vue';
import { Slider } from '@ark-ui/vue/slider';
import { NumberInput } from '@ark-ui/vue/number-input';
import type { PropertyField } from '@pagekitjs/types';

interface RangeField extends PropertyField {
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

interface Props {
  field: RangeField;
}

const props = defineProps<Props>();
const min = computed(() => props.field.min ?? 0);
const max = computed(() => props.field.max ?? 100);
const step = computed(() => props.field.step ?? 1);

const value = defineModel<number>();

const sliderValue = computed({
  get: () => [value.value ?? props.field.default ?? props.field.min ?? 0],
  set: (newValues: number[]) => {
    value.value = newValues[0];
  },
});

const stringValue = computed({
  get: () => {
    const currentValue = value.value ?? props.field.default ?? props.field.min ?? 0;
    return currentValue.toString();
  },
  set: (val: string) => {
    const num = parseFloat(val);
    value.value = isNaN(num) ? undefined : num;
  },
});
</script>

<template>
  <Slider.Root v-model="sliderValue" :min="min" :max="max" :step="step" class="flex flex-col gap-1.5 w-full">
    <Slider.Label v-if="field.label" class="block text-[12px] font-medium text-neutral-300 tracking-[0.01em]">
      {{ field.label }}
    </Slider.Label>

    <div class="flex items-center gap-3">
      <Slider.Control class="flex-1 flex items-center h-6 select-none touch-none cursor-pointer">
        <Slider.Track class="flex-1 overflow-hidden h-1.5 rounded-full bg-[#333333]">
          <Slider.Range class="h-full bg-accent rounded-full" />
        </Slider.Track>
        <Slider.Thumb
          :index="0"
          :key="0"
          class="h-3.5 w-3.5 bg-white rounded-full shadow-[0_1px_4px_rgba(0,0,0,0.6)] outline-none border-2 border-accent hover:scale-110 transition-transform cursor-grab active:cursor-grabbing"
        />
      </Slider.Control>

      <NumberInput.Root v-model="stringValue" :min="min" :max="max" :step="step" class="flex-none w-[68px]">
        <NumberInput.Control
          class="flex items-center h-8 bg-[#262626] border border-white/[0.08] rounded-md overflow-hidden transition-colors hover:border-white/[0.15] focus-within:border-accent/80 focus-within:ring-1 focus-within:ring-accent/35"
        >
          <NumberInput.Input
            class="w-full px-2 bg-transparent text-[12px] tabular-nums text-neutral-100 text-right focus:outline-none appearance-none"
          />
          <div v-if="field.unit" class="pr-2 text-[11px] font-medium text-neutral-400 select-none">
            {{ field.unit }}
          </div>
        </NumberInput.Control>
      </NumberInput.Root>
    </div>
  </Slider.Root>
</template>
