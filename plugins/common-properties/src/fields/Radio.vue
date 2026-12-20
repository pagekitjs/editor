<script setup lang="ts">
import { RadioGroup } from '@ark-ui/vue/radio-group';
import type { PropertyField } from '@pagekitjs/types';

interface Props {
  field: PropertyField;
}

defineProps<Props>();

const value = defineModel<any>();
</script>

<template>
  <RadioGroup.Root v-model="value" class="flex flex-col gap-1.5">
    <RadioGroup.Label v-if="field.label" class="block text-[12px] font-medium text-neutral-300 tracking-[0.01em]">
      {{ field.label }}
    </RadioGroup.Label>

    <div class="flex flex-col gap-1">
      <RadioGroup.Item
        v-for="option in field.options"
        :key="option.value"
        :value="option.value"
        class="flex items-center gap-2.5 px-2.5 py-1.5 rounded-md bg-[#262626] border border-white/[0.06] hover:border-white/[0.14] data-[state=checked]:bg-[#2e2e2e] data-[state=checked]:border-accent/60 cursor-pointer transition-colors"
      >
        <RadioGroup.ItemControl
          class="w-3.5 h-3.5 rounded-full border border-white/25 bg-[#1b1b1b] flex items-center justify-center shrink-0 transition-colors data-[state=checked]:border-accent"
        >
          <span
            class="w-1.5 h-1.5 rounded-full bg-accent transition-transform scale-0"
            :class="{ 'scale-100': value === option.value }"
          />
        </RadioGroup.ItemControl>
        <RadioGroup.ItemText class="text-[12.5px] text-neutral-200">
          {{ option.label || option.value }}
        </RadioGroup.ItemText>
        <RadioGroup.ItemHiddenInput />
      </RadioGroup.Item>
    </div>
  </RadioGroup.Root>
</template>
