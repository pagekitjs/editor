<script setup lang="ts">
const { t } = useI18n();
const { isEnabled, toggle } = useInspector();
</script>

<template>
  <UiButton
    @click="toggle"
    :variant="isEnabled ? 'subtle' : 'default'"
    size="md"
    square
    :title="isEnabled ? t('header.disableInspector') : t('header.enableInspector')"
  >
    <InspectIcon class="w-4 h-4" />
  </UiButton>
</template>
