<script setup lang="ts">
const { t } = useI18n();
const { undo, canUndo } = useComposeEngine();

const handleUndo = () => {
  undo();
};
</script>

<template>
  <UiButton square variant="none" rounded="full" :disabled="!canUndo" @click="handleUndo" :title="t('header.undo')">
    <icon-arrow-uturn-left />
  </UiButton>
</template>
