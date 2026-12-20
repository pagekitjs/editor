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
  <Field.Root>
    <Field.Label class="block text-sm font-medium text-gray-100 mb-1">
      {{ field.label }}
    </Field.Label>

    <Field.Input
      v-model="value"
      class="w-full h-9 px-2 border text-gray-100 border-neutral-700 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-accent"
      :placeholder="field.placeholder"
    />
  </Field.Root>
</template>
