<script setup lang="ts">
import { createListCollection, Select } from '@ark-ui/vue/select';
import { computed } from 'vue';

interface PropertyFieldOption {
  value: any;
  label?: string;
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
      })) || [],
  })
);

const selectedValues = computed({
  get: () => (value.value !== undefined && value.value !== null && value.value !== '' ? [value.value] : []),
  set: (newValues: any[]) => {
    value.value = newValues[0] ?? null;
  },
});
</script>

<template>
  <!-- Segment Group variant -->
  <div v-if="variant === 'segment'" class="flex flex-col gap-1.5">
    <label v-if="field.label" class="block text-[12px] font-medium text-neutral-300 tracking-[0.01em]">
      {{ field.label }}
    </label>

    <div class="flex items-center p-0.5 rounded-md bg-[#1f1f1f] border border-white/[0.07] gap-0.5">
      <button
        v-for="option in field.options"
        :key="option.value"
        type="button"
        class="flex-1 h-7 px-2 text-center cursor-pointer rounded-[5px] text-[12px] font-medium text-neutral-400 hover:text-neutral-200 transition-all data-[state=checked]:bg-[#383838] data-[state=checked]:text-white data-[state=checked]:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_1px_2px_rgba(0,0,0,0.35)]"
        :data-state="value === option.value ? 'checked' : 'unchecked'"
        @click="value = option.value"
      >
        {{ option.label || option.value }}
      </button>
    </div>
  </div>

  <!-- Select dropdown variant -->
  <Select.Root
    v-else
    v-model="selectedValues"
    :collection="selectItems"
    :positioning="{ gutter: 4 }"
    class="flex flex-col gap-1.5"
  >
    <Select.Label v-if="field.label" class="block text-[12px] font-medium text-neutral-300 tracking-[0.01em]">
      {{ field.label }}
    </Select.Label>
    <Select.Control class="w-full">
      <Select.Trigger
        class="flex items-center justify-between w-full h-8 px-2.5 bg-[#262626] border border-white/[0.08] rounded-md text-neutral-100 hover:bg-[#2c2c2c] hover:border-white/[0.15] focus:outline-none focus:border-accent/80 focus:ring-1 focus:ring-accent/35 transition-colors cursor-pointer"
      >
        <Select.ValueText
          class="text-[12.5px] text-neutral-100 truncate"
          :placeholder="field.placeholder || 'Select an option...'"
        />
        <Select.Indicator class="ml-2 shrink-0 text-neutral-400">
          <icon-chevron-down class="w-3.5 h-3.5" />
        </Select.Indicator>
      </Select.Trigger>
    </Select.Control>

    <Select.Positioner class="w-[var(--reference-width)] !z-50">
      <Select.Content
        class="p-1 bg-[#222222] border border-white/[0.1] rounded-md shadow-xl max-h-60 overflow-auto focus:outline-none"
      >
        <Select.Item
          v-for="item in selectItems.items"
          :key="item.value"
          :item="item"
          class="flex items-center px-2.5 py-1.5 rounded-[4px] text-[12.5px] text-neutral-200 hover:bg-white/[0.08] cursor-pointer transition-colors data-[state=checked]:bg-white/[0.1] data-[state=checked]:text-white"
        >
          <Select.ItemText class="truncate">{{ item.label }}</Select.ItemText>
          <Select.ItemIndicator class="ml-auto pl-2 text-accent">
            <icon-check class="w-3.5 h-3.5" />
          </Select.ItemIndicator>
        </Select.Item>
      </Select.Content>
    </Select.Positioner>
  </Select.Root>
</template>
