<script setup lang="ts">
const { t } = useI18n();
const { redo, canRedo } = useComposeEngine();

const handleRedo = () => {
  redo();
};
</script>

<template>
  <UiButton square variant="none" rounded="full" :disabled="!canRedo" @click="handleRedo" :title="t('header.redo')">
    <icon-arrow-uturn-right />
  </UiButton>
</template>
