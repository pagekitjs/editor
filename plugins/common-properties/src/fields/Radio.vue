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
  <RadioGroup.Root v-model="value" class="Editor-UI-field Editor-UI-field--stacked">
    <RadioGroup.Label v-if="field.label" class="Editor-UI-field__label">
      {{ field.label }}
    </RadioGroup.Label>

    <div class="flex flex-col gap-1.5 w-full">
      <RadioGroup.Item
        v-for="option in field.options"
        :key="option.value"
        :value="option.value"
        class="flex items-center gap-2.5 px-2.5 py-1.5 rounded-lg bg-ui-surface border border-ui-border hover:border-ui-border-strong data-[state=checked]:bg-ui-surface-active data-[state=checked]:border-ui-primary cursor-pointer transition-colors"
      >
        <RadioGroup.ItemControl
          class="w-4 h-4 rounded-full border border-ui-border-strong bg-ui-surface flex items-center justify-center shrink-0 transition-colors data-[state=checked]:border-ui-primary"
        >
          <span
            class="w-2 h-2 rounded-full bg-ui-primary transition-transform scale-0"
            :class="{ 'scale-100': value === option.value }"
          />
        </RadioGroup.ItemControl>
        <RadioGroup.ItemText class="text-xs text-ui-text">
          {{ option.label || option.value }}
        </RadioGroup.ItemText>
        <RadioGroup.ItemHiddenInput />
      </RadioGroup.Item>
    </div>
  </RadioGroup.Root>
</template>
