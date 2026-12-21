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
  <!-- Switch variant (label left, toggle right) -->
  <Switch.Root v-if="variant === 'switch'" v-model:checked="checked" class="Editor-UI-field cursor-pointer select-none">
    <Switch.Label class="Editor-UI-field__label cursor-pointer">
      {{ field.label }}
    </Switch.Label>
    <div class="Editor-UI-field__control">
      <Switch.Control class="Editor-UI-switch__control">
        <Switch.Thumb class="Editor-UI-switch__thumb" />
      </Switch.Control>
    </div>
    <Switch.HiddenInput />
  </Switch.Root>

  <!-- Checkbox variant -->
  <label v-else class="flex items-center gap-2.5 py-0.5 cursor-pointer select-none">
    <span class="relative flex items-center justify-center w-4 h-4">
      <input type="checkbox" v-model="checked" class="peer sr-only" />
      <span
        class="w-4 h-4 rounded-sm bg-ui-surface border border-ui-border-strong transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-ui-focus peer-checked:bg-ui-primary peer-checked:border-ui-primary flex items-center justify-center"
      >
        <svg
          v-if="checked"
          class="w-2.5 h-2.5 text-ui-primary-text"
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
    <span class="text-xs text-ui-text-secondary">
      {{ field.label }}
    </span>
  </label>
</template>
