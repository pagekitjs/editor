<script setup lang="ts">
import { computed } from 'vue';
import type { PropertyField } from '@pagekitjs/types';
import { Switch } from '@ark-ui/vue/switch';

interface Props {
  field: PropertyField;
}

const props = defineProps<Props>();
const variant = computed(() => props.field.variant || 'switch');

const checked = defineModel<boolean>();
</script>

<template>
  <!-- Switch variant -->
  <Switch.Root
    v-if="variant === 'switch'"
    v-model:checked="checked"
    class="flex items-center justify-between gap-3 py-0.5 cursor-pointer select-none group"
  >
    <Switch.Label class="text-[12px] font-medium text-neutral-300 group-hover:text-neutral-100 transition-colors">
      {{ field.label }}
    </Switch.Label>
    <Switch.Control
      class="w-8 h-4 p-0.5 inline-flex items-center bg-[#262626] border border-white/10 rounded-full data-[state=checked]:bg-accent data-[state=checked]:border-accent relative transition-colors"
    >
      <Switch.Thumb
        class="w-3.5 h-3.5 bg-neutral-300 rounded-full shadow-sm data-[state=checked]:bg-neutral-950 data-[state=checked]:translate-x-3.5 transition-transform duration-150"
      />
    </Switch.Control>
    <Switch.HiddenInput />
  </Switch.Root>

  <!-- Checkbox variant -->
  <label v-else class="flex items-center gap-2.5 py-0.5 cursor-pointer select-none group">
    <span class="relative flex items-center justify-center w-4 h-4">
      <input type="checkbox" v-model="checked" class="peer sr-only" />
      <span
        class="w-4 h-4 rounded-sm bg-[#262626] border border-white/[0.14] transition-colors peer-hover:border-white/[0.28] peer-focus-visible:ring-1 peer-focus-visible:ring-accent peer-checked:bg-accent peer-checked:border-accent flex items-center justify-center"
      >
        <svg
          v-if="checked"
          class="w-2.5 h-2.5 text-neutral-950"
          viewBox="0 0 12 12"
          fill="none"
          stroke="currentColor"
          stroke-width="2.2"
          stroke-linecap="round"
          stroke-linejoin="round"
        >
          <path d="M2.5 6.2L5 8.7L9.5 3.5" />
        </svg>
      </span>
    </span>
    <span class="text-[12px] font-medium text-neutral-300 group-hover:text-neutral-100 transition-colors">
      {{ field.label }}
    </span>
  </label>
</template>
