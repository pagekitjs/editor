<script setup lang="ts">
interface Props {
  zoomScale?: number;
}

const props = withDefaults(defineProps<Props>(), {
  zoomScale: 1,
});

const { t } = useI18n();
const { state, cancelEdit } = useDirectEdit();
const { iframeRect } = useInspector();

// const toolbarRef = ref<HTMLElement>();

const isVisible = computed(() => {
  return state.activeEdit !== null && state.activeEdit.rect && iframeRect.value;
});

const toolbarStyle = computed(() => {
  if (!isVisible.value || !state.activeEdit?.rect || !iframeRect.value) {
    return { display: 'none' };
  }

  const editRect = state.activeEdit.rect;
  const canvasRect = iframeRect.value;
  const zoomScale = props.zoomScale;

  const toolbarHeight = 36;
  const margin = 8;

  const left = canvasRect.left + editRect.left * zoomScale;
  const top = canvasRect.top + editRect.top * zoomScale - toolbarHeight - margin;

  const shouldPositionBelow = top < canvasRect.top;
  const finalTop = shouldPositionBelow ? canvasRect.top + editRect.bottom * zoomScale + margin : top;

  return {
    position: 'fixed' as const,
    left: `${left}px`,
    top: `${finalTop}px`,
    zIndex: 9999,
  };
});

function handleCancel() {
  cancelEdit();
}
</script>

<template>
  <Transition
    enter-active-class="transition-all duration-100 ease-out"
    enter-from-class="opacity-0 -translate-y-1"
    enter-to-class="opacity-100 translate-y-0"
    leave-active-class="transition-all duration-75 ease-in"
    leave-from-class="opacity-100 translate-y-0"
    leave-to-class="opacity-0 -translate-y-1"
  >
    <div
      v-if="isVisible"
      ref="toolbarRef"
      class="Editor-UI-popover flex items-center gap-1.5 px-2.5 py-1.5"
      :style="toolbarStyle"
    >
      <div class="flex items-center gap-1.5 text-xs text-ui-text-secondary pr-2 border-r border-ui-border">
        <span class="w-2 h-2 rounded-full bg-ui-interactive animate-pulse" />
        <span>{{ t('directEdit.editing') }}</span>
      </div>

      <div v-if="state.activeEdit" class="text-xs font-medium text-ui-text px-1.5">
        {{ state.activeEdit.propertyId }}
      </div>

      <div class="flex items-center gap-1.5 pl-2 border-l border-ui-border">
        <UiButton variant="plain" size="sm" square :tooltip="t('common.cancel')" @click="handleCancel">
          <icon-x-mark />
        </UiButton>

        <span class="text-[11px] text-ui-text-secondary">
          {{ t('directEdit.clickOutside') }}
        </span>
      </div>
    </div>
  </Transition>
</template>
