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
  <Field.Root class="Editor-UI-field Editor-UI-field--stacked">
    <Field.Label v-if="field.label" class="Editor-UI-field__label">
      {{ field.label }}
    </Field.Label>

    <Field.Input v-model="value" class="Editor-UI-input" :placeholder="field.placeholder" />
  </Field.Root>
</template>
