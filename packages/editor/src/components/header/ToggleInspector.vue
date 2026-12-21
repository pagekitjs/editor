<script setup lang="ts">
const { t } = useI18n();
const { isEnabled, toggle } = useInspector();
</script>

<template>
  <UiButton
    variant="plain"
    size="md"
    rounded="full"
    square
    :active="isEnabled"
    :tooltip="isEnabled ? t('header.disableInspector') : t('header.enableInspector')"
    shortcut="i"
    @click="toggle"
  >
    <InspectIcon class="size-4.5" />
  </UiButton>
</template>
