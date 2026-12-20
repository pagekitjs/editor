<script setup lang="ts">
import type { PropertyField } from '@pagekitjs/types';
import { Field } from '@ark-ui/vue/field';

interface Props {
  field: PropertyField;
}

defineProps<Props>();

const value = defineModel<string>();
</script>

<template>
  <Field.Root class="flex flex-col gap-1.5">
    <Field.Label v-if="field.label" class="block text-[12px] font-medium text-neutral-300 tracking-[0.01em]">
      {{ field.label }}
    </Field.Label>

    <Field.Input
      v-model="value"
      class="w-full h-8 px-2.5 text-[12.5px] text-neutral-100 placeholder:text-neutral-500 bg-[#262626] border border-white/8 rounded-md transition-colors hover:border-white/15 focus:outline-none focus:border-accent/80 focus:ring-1 focus:ring-accent/35"
      :placeholder="field.placeholder"
    />
  </Field.Root>
</template>
