<script setup lang="ts">
const props = defineProps<{
  onClick?: (event: MouseEvent) => void;
}>();

const { t } = useI18n();

const handleClick = (event: MouseEvent) => {
  props.onClick?.(event);
};
</script>

<template>
  <UiButton
    square
    data-btn-id=""
    variant="plain"
    size="md"
    rounded="full"
    :tooltip="t('header.exit')"
    @click="handleClick"
  >
    <icon-arrow-left-start-on-rectangle />
  </UiButton>
</template>
