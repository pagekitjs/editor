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
  <NumberInput.Root v-model="stringValue" :min="field.min" :max="field.max" :step="field.step" class="Editor-UI-field">
    <NumberInput.Label v-if="field.label" class="Editor-UI-field__label">
      {{ field.label }}
    </NumberInput.Label>

    <div class="Editor-UI-field__control">
      <NumberInput.Control class="Editor-UI-input-group">
        <NumberInput.Input class="Editor-UI-input-group__input" :placeholder="field.placeholder" />
        <span v-if="field.unit" class="Editor-UI-input-group__suffix">
          {{ field.unit }}
        </span>
      </NumberInput.Control>
    </div>
  </NumberInput.Root>
</template>
