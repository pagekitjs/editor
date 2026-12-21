<script setup lang="ts">
const { currentDeviceData } = useDeviceMode();
const { currentPreviewUrl, registerFrame, sendMessage } = usePreview();
const { updateIframeRect, clearHoveredBlock } = useInspector();
const { open: openBlocksPopover, getInsertionContext } = useBlocksPopover();
const { clearSelection } = useSelectedBlock();

const canvasContainer = ref<HTMLElement>();
const previewWrapper = ref<HTMLElement>();
const containerWidth = ref(0);

const currentDeviceWidth = computed(() => currentDeviceData.value?.width);

const zoomScale = computed(() => {
  const availableWidth = containerWidth.value;

  if (availableWidth <= 0) {
    return 1;
  }

  if (!currentDeviceWidth.value || currentDeviceWidth.value === 0) {
    return 1;
  }

  // If device width fits, use 1:1 scale
  if (currentDeviceWidth.value <= availableWidth) {
    return 1;
  }

  // Calculate scale so the scaled canvas width exactly matches the available width
  const scale = availableWidth / currentDeviceWidth.value;
  return Math.min(scale, 1);
});

const canvasStyle = computed(() => {
  const scale = zoomScale.value;

  // For "fit" mode, use 100% width to fill container
  const width = currentDeviceWidth.value === 0 ? '100%' : `${currentDeviceWidth.value}px`;

  // Disable transform for fit mode
  const transform = currentDeviceWidth.value === 0 ? 'none' : `scale(${scale})`;

  return {
    width,
    height: `${100 / scale}%`,
    transform,
    transformOrigin: '0 0',
  };
});

const updateIframePosition = () => {
  if (canvasContainer.value) {
    const rect = canvasContainer.value.getBoundingClientRect();
    updateIframeRect(rect);
  }
};

const onFrameLoad = (event: Event) => {
  clearSelection();
  clearHoveredBlock();
  registerFrame(event.target as HTMLIFrameElement);
  updateIframePosition();
};

const handleOverlayButtonHover = (blockId: string) => {
  sendMessage('pagekit.inspector.overlay-button-enter', { blockId });
};

const handleOverlayButtonLeave = (blockId: string) => {
  sendMessage('pagekit.inspector.overlay-button-leave', { blockId });
};

const handleInsertBefore = (targetBlockId: string, event: MouseEvent) => {
  const context = getInsertionContext(targetBlockId, 'before');
  openBlocksPopover({
    anchor: event.target as HTMLElement,
    context,
  });
};

const handleInsertAfter = (targetBlockId: string, event: MouseEvent) => {
  const context = getInsertionContext(targetBlockId, 'after');
  openBlocksPopover({
    anchor: event.target as HTMLElement,
    context,
  });
};

let resizeObserver: ResizeObserver | null = null;

onMounted(() => {
  if (previewWrapper.value) {
    containerWidth.value = previewWrapper.value.getBoundingClientRect().width;
    resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        containerWidth.value = entry.contentRect.width;
      }
      updateIframePosition();
    });
    resizeObserver.observe(previewWrapper.value);
    previewWrapper.value.addEventListener('scroll', updateIframePosition, { passive: true });
  }

  window.addEventListener('scroll', updateIframePosition, { passive: true });
  window.addEventListener('resize', updateIframePosition, { passive: true });
});

onUnmounted(() => {
  resizeObserver?.disconnect();
  resizeObserver = null;
  previewWrapper.value?.removeEventListener('scroll', updateIframePosition);
  window.removeEventListener('scroll', updateIframePosition);
  window.removeEventListener('resize', updateIframePosition);
});
</script>

<template>
  <div ref="previewWrapper" class="Editor-UI-preview-wrapper preview-wrapper">
    <div ref="canvasContainer" class="Editor-UI-preview-canvas" :style="canvasStyle">
      <iframe :src="currentPreviewUrl" class="w-full h-full border-0 preview-iframe" @load="onFrameLoad" />

      <HoveredBlockOverlay
        @button-enter="handleOverlayButtonHover"
        @button-leave="handleOverlayButtonLeave"
        @insert-before="handleInsertBefore"
        @insert-after="handleInsertAfter"
      />

      <SelectedBlockOverlay />
    </div>
  </div>
</template>
