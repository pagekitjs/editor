<script setup lang="ts">
interface Props {
  zoomScale?: number;
}

const props = withDefaults(defineProps<Props>(), {
  zoomScale: 1,
});

const { t } = useI18n();
const { engine, getBlockById } = useComposeEngine();
const { isEnabled, selectedBlockRect, iframeRect } = useInspector();
const { selectedBlock, canMoveToPrevious, canMoveToNext, moveToPrevious, moveToNext, duplicate, toggle, remove } =
  useSelectedBlock();

const toolbarElement = ref<HTMLElement>();
const toolbarDimensions = ref({ width: 200, height: 36 });

const isVisible = computed(() => {
  return (
    isEnabled.value &&
    selectedBlockRect.value &&
    iframeRect.value &&
    !selectedBlock.value?.disabled &&
    !selectedBlock.value?.ghost
  );
});

const isStaticBlock = computed(() => selectedBlock.value?.static === true);

const selectedBlockInfo = computed(() => {
  if (!selectedBlock.value) return { name: t('common.block'), icon: '' };
  const block = getBlockById(selectedBlock.value.id);
  if (!block) return { name: t('common.block'), icon: '' };
  const schema = engine.getBlockSchema(block.type);
  return {
    name: schema?.meta?.name || block.type || t('common.block'),
    icon: schema?.meta?.icon || '',
  };
});

const blockName = computed(() => selectedBlockInfo.value.name);
const blockIcon = computed(() => selectedBlockInfo.value.icon);

const shouldShowLabel = computed(() => {
  if (!selectedBlockRect.value || !blockName.value) return false;
  const estimatedLabelWidth = 14 + 6 + blockName.value.length * 7 + 20;
  return selectedBlockRect.value.width >= estimatedLabelWidth;
});

// Round top/bottom corners to match PreviewCanvas radius when touching top or bottom edges
const isAtTopEdge = computed(() => Boolean(selectedBlockRect.value && selectedBlockRect.value.top <= 4));
const isNearTopEdge = computed(() => Boolean(selectedBlockRect.value && selectedBlockRect.value.top < 24));
const isAtBottomEdge = computed(() => {
  if (!selectedBlockRect.value || !iframeRect.value) return false;
  return selectedBlockRect.value.top + selectedBlockRect.value.height >= iframeRect.value.height - 4;
});

const overlayBorderStyle = computed(() => ({
  borderTopLeftRadius: isAtTopEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
  borderTopRightRadius: isAtTopEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
  borderBottomLeftRadius: isAtBottomEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
  borderBottomRightRadius: isAtBottomEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
}));

const badgeStyle = computed(() => {
  if (isNearTopEdge.value) {
    return {
      top: '2px',
      left: '2px',
      borderTopLeftRadius: isAtTopEdge.value ? 'calc(var(--editor-ui-radius-lg) - 2px)' : '0px',
      borderTopRightRadius: '0px',
      borderBottomRightRadius: 'var(--editor-ui-radius-sm)',
      borderBottomLeftRadius: '0px',
    };
  }

  return {
    top: '-22px',
    left: '0px',
    borderTopLeftRadius: 'var(--editor-ui-radius-xs)',
    borderTopRightRadius: 'var(--editor-ui-radius-xs)',
    borderBottomRightRadius: '0px',
    borderBottomLeftRadius: '0px',
  };
});

const wrapperStyle = computed(() => {
  if (!selectedBlockRect.value || !iframeRect.value) return {};
  return {
    position: 'absolute' as const,
    left: `${selectedBlockRect.value.left}px`,
    top: `${selectedBlockRect.value.top}px`,
    width: `${selectedBlockRect.value.width}px`,
    height: `${selectedBlockRect.value.height}px`,
  };
});

watch(
  [toolbarElement, isVisible],
  async () => {
    if (toolbarElement.value && isVisible.value) {
      await nextTick();
      if (toolbarElement.value) {
        const rect = toolbarElement.value.getBoundingClientRect();
        toolbarDimensions.value = { width: rect.width, height: rect.height };
      }
    }
  },
  { immediate: true }
);

const toolbarStyle = computed(() => {
  if (!selectedBlockRect.value || !iframeRect.value) return {};

  const blockRect = selectedBlockRect.value;
  const { width: toolbarWidth, height: toolbarHeight } = toolbarDimensions.value;
  const margin = 4;
  const zoomScale = props.zoomScale;
  const scaledBlockWidth = blockRect.width * zoomScale;

  const shouldPositionBelow = blockRect.top < toolbarHeight + margin;
  const top = shouldPositionBelow ? blockRect.height + margin : -((toolbarHeight + margin) / zoomScale);
  const shouldPositionLeft = scaledBlockWidth <= toolbarWidth;

  const style: any = {
    position: 'absolute' as const,
    top: `${top}px`,
  };

  if (shouldPositionLeft) {
    style.left = '0px';
  } else {
    style.right = '0px';
  }

  return style;
});
</script>

<template>
  <div v-if="isVisible" class="absolute inset-0 w-full h-full pointer-events-none z-10" :style="wrapperStyle">
    <!-- Selection highlight box (rounded at preview canvas edges) -->
    <div class="Editor-UI-overlay--selected absolute inset-0" :style="overlayBorderStyle" />

    <!-- Selected block badge: inside top-left when near top edge, outside above border otherwise -->
    <div v-if="shouldShowLabel" class="Editor-UI-overlay__badge absolute pointer-events-none" :style="badgeStyle">
      <span
        v-if="blockIcon"
        class="w-3 h-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full [&_svg]:fill-current"
        v-html="blockIcon"
      />
      <span>{{ blockName }}</span>
    </div>

    <div
      ref="toolbarElement"
      class="Editor-UI-popover absolute flex gap-0.5 rounded-full p-1 z-10 pointer-events-auto"
      :style="toolbarStyle"
    >
      <PreviewToolbarButton
        v-if="!isStaticBlock"
        :disabled="!canMoveToPrevious"
        :title="t('block.moveToPrevious')"
        @click="moveToPrevious"
      >
        <icon-arrow-long-up-16-solid />
      </PreviewToolbarButton>

      <PreviewToolbarButton
        v-if="!isStaticBlock"
        :disabled="!canMoveToNext"
        :title="t('block.moveToNext')"
        @click="moveToNext"
      >
        <icon-arrow-long-down-16-solid />
      </PreviewToolbarButton>

      <PreviewToolbarButton v-if="!isStaticBlock" :title="t('block.duplicate')" @click="duplicate">
        <icon-document-duplicate-16-solid />
      </PreviewToolbarButton>

      <PreviewToolbarButton :title="t('block.disable')" @click="toggle">
        <icon-eye-slash-16-solid />
      </PreviewToolbarButton>

      <PreviewToolbarButton v-if="!isStaticBlock" variant="danger" :title="t('block.remove')" @click="remove">
        <icon-trash-16-solid />
      </PreviewToolbarButton>
    </div>
  </div>
</template>
