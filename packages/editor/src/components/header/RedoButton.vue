<script setup lang="ts">
const { t } = useI18n();
const { redo, canRedo } = useComposeEngine();

const handleRedo = () => {
  redo();
};
</script>

<template>
  <UiButton
    square
    variant="plain"
    size="sm"
    rounded="full"
    :disabled="!canRedo"
    :tooltip="t('header.redo')"
    shortcut="mod+shift+z"
    @click="handleRedo"
  >
    <icon-arrow-uturn-right />
  </UiButton>
</template>
