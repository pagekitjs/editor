<script setup lang="ts">
withDefaults(
  defineProps<{
    variant?: 'connected' | 'pill';
    label?: string;
  }>(),
  {
    variant: 'connected',
  }
);
</script>

<template>
  <div class="Editor-UI-button-group" :class="`Editor-UI-button-group--${variant}`" role="group" :aria-label="label">
    <slot />
  </div>
</template>
