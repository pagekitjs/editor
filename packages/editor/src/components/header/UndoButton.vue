<script setup lang="ts">
const { t } = useI18n();
const { undo, canUndo } = useComposeEngine();

const handleUndo = () => {
  undo();
};
</script>

<template>
  <UiButton
    square
    variant="plain"
    size="sm"
    rounded="full"
    :disabled="!canUndo"
    :tooltip="t('header.undo')"
    shortcut="mod+z"
    @click="handleUndo"
  >
    <icon-arrow-uturn-left />
  </UiButton>
</template>
