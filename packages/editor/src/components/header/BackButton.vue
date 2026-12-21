<script setup lang="ts">
const { t } = useI18n();
</script>

<template>
  <UiButton square variant="plain" size="md" rounded="full" :tooltip="t('header.exit')">
    <icon-arrow-left-start-on-rectangle />
  </UiButton>
</template>
