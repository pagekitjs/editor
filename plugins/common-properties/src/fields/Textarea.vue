<script setup lang="ts">
import { Field } from '@ark-ui/vue/field';
import type { PropertyField } from '@pagekitjs/types';

interface Props {
  field: PropertyField;
}

defineProps<Props>();

const value = defineModel<string>();
</script>

<template>
  <Field.Root>
    <Field.Label class="block text-sm font-medium text-gray-100 mb-1">
      {{ field.label || field.id }}
    </Field.Label>

    <Field.Textarea
      v-model="value"
      class="w-full px-3 py-2 border text-gray-100 border-neutral-700 rounded-md focus:outline-none focus:ring-2 focus:ring-accent focus:border-transparent resize-vertical"
      :rows="field.rows || 3"
      :placeholder="field.placeholder"
    />
  </Field.Root>
</template>
