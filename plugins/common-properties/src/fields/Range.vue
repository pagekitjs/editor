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
  <Slider.Root v-model="sliderValue" :min="min" :max="max" :step="step" class="Editor-UI-field">
    <Slider.Label v-if="field.label" class="Editor-UI-field__label">
      {{ field.label }}
    </Slider.Label>

    <div class="Editor-UI-field__control">
      <div class="Editor-UI-slider">
        <Slider.Control class="Editor-UI-slider__control">
          <Slider.Track class="Editor-UI-slider__track">
            <Slider.Range class="Editor-UI-slider__range" />
          </Slider.Track>
          <Slider.Thumb :index="0" :key="0" class="Editor-UI-slider__thumb">
            <Slider.HiddenInput />
          </Slider.Thumb>
        </Slider.Control>

        <NumberInput.Root v-model="stringValue" :min="min" :max="max" :step="step" class="Editor-UI-slider__number">
          <NumberInput.Control class="Editor-UI-input-group">
            <NumberInput.Input class="Editor-UI-input-group__input" />
            <span v-if="field.unit" class="Editor-UI-input-group__suffix">
              {{ field.unit }}
            </span>
          </NumberInput.Control>
        </NumberInput.Root>
      </div>
    </div>
  </Slider.Root>
</template>
