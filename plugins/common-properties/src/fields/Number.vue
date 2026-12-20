<script setup lang="ts">
import type { PropertyField } from '@pagekitjs/types';
import { NumberInput } from '@ark-ui/vue/number-input';
import { computed } from 'vue';

interface NumberField extends PropertyField {
  min?: number;
  max?: number;
  step?: number;
  unit?: string;
}

interface Props {
  field: NumberField;
}

defineProps<Props>();

const numberValue = defineModel<number>();

const stringValue = computed({
  get: () => numberValue.value?.toString() ?? '',
  set: (val: string) => {
    const num = parseFloat(val);
    numberValue.value = isNaN(num) ? undefined : num;
  },
});
</script>

<template>
  <NumberInput.Root
    v-model="stringValue"
    :min="field.min"
    :max="field.max"
    :step="field.step"
    class="flex flex-col gap-1.5"
  >
    <NumberInput.Label v-if="field.label" class="block text-[12px] font-medium text-neutral-300 tracking-[0.01em]">
      {{ field.label }}
    </NumberInput.Label>

    <NumberInput.Control
      class="flex items-center h-8 bg-[#262626] text-neutral-100 border border-white/[0.08] rounded-md overflow-hidden transition-colors hover:border-white/[0.15] focus-within:border-accent/80 focus-within:ring-1 focus-within:ring-accent/35"
    >
      <NumberInput.Input
        class="flex-1 w-0 h-full px-2.5 bg-transparent text-[12.5px] tabular-nums text-neutral-100 placeholder:text-neutral-500 focus:outline-none"
        :placeholder="field.placeholder"
      />
      <span v-if="field.unit" class="pr-2 text-[11px] font-medium text-neutral-400 select-none">
        {{ field.unit }}
      </span>
      <div class="flex flex-col h-full border-l border-white/[0.07]">
        <NumberInput.IncrementTrigger
          class="flex-1 flex items-center justify-center px-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100 cursor-pointer transition-colors"
        >
          <icon-chevron-up class="w-3 h-3" />
        </NumberInput.IncrementTrigger>
        <NumberInput.DecrementTrigger
          class="flex-1 flex items-center justify-center px-1.5 text-neutral-400 hover:bg-white/[0.08] hover:text-neutral-100 cursor-pointer border-t border-white/[0.07] transition-colors"
        >
          <icon-chevron-down class="w-3 h-3" />
        </NumberInput.DecrementTrigger>
      </div>
    </NumberInput.Control>
  </NumberInput.Root>
</template>
