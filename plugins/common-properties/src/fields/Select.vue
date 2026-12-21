<script setup lang="ts">
import { createListCollection, Select } from '@ark-ui/vue/select';
import { SegmentGroup } from '@ark-ui/vue/segment-group';
import { computed } from 'vue';

interface PropertyFieldOption {
  value: any;
  label?: string;
  icon?: string;
}

interface PropertyField {
  id: string;
  type: string;
  label?: string;
  placeholder?: string;
  variant?: 'select' | 'segment';
  options?: PropertyFieldOption[];
}

interface Props {
  field: PropertyField;
}

const props = defineProps<Props>();
const value = defineModel<any>();
const variant = computed(() => props.field.variant || 'select');

const selectItems = computed(() =>
  createListCollection({
    items:
      props.field.options?.map((option) => ({
        label: option.label || option.value,
        value: option.value,
        icon: option.icon,
      })) || [],
  })
);

const selectedOption = computed(() => props.field.options?.find((opt) => opt.value === value.value));

const selectedValues = computed({
  get: () => (value.value !== undefined && value.value !== null && value.value !== '' ? [value.value] : []),
  set: (newValues: any[]) => {
    value.value = newValues[0] ?? null;
  },
});

const segmentValue = computed({
  get: () => (value.value !== undefined && value.value !== null ? String(value.value) : ''),
  set: (val: string) => {
    const match = props.field.options?.find((o) => String(o.value) === val);
    value.value = match ? match.value : val;
  },
});
</script>

<template>
  <!-- Segment Group variant (Ark UI SegmentGroup; stacks when >3 options so items never overflow) -->
  <SegmentGroup.Root
    v-if="variant === 'segment'"
    v-model="segmentValue"
    class="Editor-UI-field"
    :class="{ 'Editor-UI-field--stacked': (field.options?.length ?? 0) > 3 }"
  >
    <SegmentGroup.Label v-if="field.label" class="Editor-UI-field__label">
      {{ field.label }}
    </SegmentGroup.Label>

    <div class="Editor-UI-field__control">
      <div class="Editor-UI-segment">
        <SegmentGroup.Indicator class="Editor-UI-segment__indicator" />
        <SegmentGroup.Item
          v-for="option in field.options"
          :key="String(option.value)"
          :value="String(option.value)"
          class="Editor-UI-segment__item"
        >
          <SegmentGroup.ItemText>{{ option.label || option.value }}</SegmentGroup.ItemText>
          <SegmentGroup.ItemControl />
          <SegmentGroup.ItemHiddenInput />
        </SegmentGroup.Item>
      </div>
    </div>
  </SegmentGroup.Root>

  <!-- Select dropdown variant (label left, pill trigger with up/down chevron right) -->
  <Select.Root
    v-else
    v-model="selectedValues"
    :collection="selectItems"
    :positioning="{ gutter: 4, sameWidth: true }"
    class="Editor-UI-field"
  >
    <Select.Label v-if="field.label" class="Editor-UI-field__label">
      {{ field.label }}
    </Select.Label>

    <div class="Editor-UI-field__control">
      <Select.Control class="Editor-UI-select">
        <Select.Trigger class="Editor-UI-select__trigger">
          <span
            v-if="selectedOption?.icon"
            class="w-4 h-4 shrink-0 text-ui-icon flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4"
            v-html="selectedOption.icon"
          />
          <Select.ValueText class="Editor-UI-select__value" :placeholder="field.placeholder || 'Select...'" />
          <Select.Indicator class="Editor-UI-select__indicator">
            <icon-chevron-up-down class="size-5 font-bold" />
          </Select.Indicator>
        </Select.Trigger>
      </Select.Control>
    </div>

    <Select.Positioner>
      <Select.Content class="Editor-UI-select__content">
        <Select.Item v-for="item in selectItems.items" :key="item.value" :item="item" class="Editor-UI-select__item">
          <span class="flex items-center gap-2 min-w-0">
            <span
              v-if="item.icon"
              class="w-4 h-4 shrink-0 text-ui-icon flex items-center justify-center [&>svg]:w-4 [&>svg]:h-4"
              v-html="item.icon"
            />
            <Select.ItemText class="truncate">{{ item.label }}</Select.ItemText>
          </span>
          <Select.ItemIndicator class="ml-auto pl-2 text-ui-interactive">
            <icon-check class="w-3.5 h-3.5" />
          </Select.ItemIndicator>
        </Select.Item>
      </Select.Content>
    </Select.Positioner>
  </Select.Root>
</template>
