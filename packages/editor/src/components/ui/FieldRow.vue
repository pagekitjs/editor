<script setup lang="ts">
withDefaults(
  defineProps<{
    label?: string;
    forId?: string;
    stacked?: boolean;
    help?: string;
  }>(),
  {
    stacked: false,
  }
);
</script>

<template>
  <div class="w-full">
    <div class="Editor-UI-field" :class="{ 'Editor-UI-field--stacked': stacked }">
      <label v-if="label" :for="forId" class="Editor-UI-field__label">
        {{ label }}
      </label>
      <div class="Editor-UI-field__control">
        <slot />
      </div>
    </div>
    <p v-if="help" class="Editor-UI-field__help">{{ help }}</p>
  </div>
</template>
