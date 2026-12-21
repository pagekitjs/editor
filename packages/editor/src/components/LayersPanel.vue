<script setup lang="ts">
import { VueDraggable, type SortableEvent } from 'vue-draggable-plus';
import { getRegionId } from '@pagekitjs/core';
import CollapseAllIcon from './CollapseAllIcon.vue';
import type { InsertBlockContext } from '../composables/blocks-popover';

const { t } = useI18n();
const { regions, moveBlock } = useComposeEngine();
const { collapseRegion, expandAncestors } = useLayersPanel();
const { open: openBlocksPopover } = useBlocksPopover();
const eventBus = useEventBus();
const { isExtraExtraLarge } = useBreakpoints();
const { hasSelection } = useSelectedBlock();
const { sidebarCollapsed, alignPropertiesPanel } = useUI();

eventBus.on('ui:block:select', (data: { blockId: string }) => {
  expandAncestors(data.blockId);

  nextTick(() => {
    const blockElement = document.querySelector(`[data-block-id="${data.blockId}"]`);
    if (blockElement) {
      blockElement.scrollIntoView?.({ behavior: 'smooth', block: 'nearest' });
    }
  });
});

const regionList = computed(() => (Array.isArray(regions.value) ? regions.value : []));

function onRegionBlockDragEnd(event: SortableEvent, regionId: string) {
  const { oldIndex, newIndex } = event;

  if (typeof newIndex === 'undefined' || oldIndex === newIndex) {
    return;
  }

  const region = regionList.value.find((r) => getRegionId(r) === regionId);
  if (!region) {
    return;
  }

  const movedBlockId = region.blocks[oldIndex as number];
  if (!movedBlockId) {
    return;
  }

  moveBlock(movedBlockId, { targetRegionId: regionId, targetIndex: newIndex });
}

function onRegionBlockMove(event: any) {
  if (event.related && event.related.classList.contains('is-static')) {
    return false;
  }
}

function addBlockToRegion(event: Event, regionId: string) {
  const button = event.target as HTMLElement;

  const context: InsertBlockContext = {
    regionId,
    index: 0,
  };

  openBlocksPopover({
    anchor: button,
    context,
  });
}
</script>

<template>
  <div class="h-full flex flex-col overflow-hidden relative">
    <div class="Editor-UI-panel__header">
      <h2 class="Editor-UI-panel__title">{{ t('layers.header') }}</h2>
    </div>

    <div class="Editor-UI-panel__body">
      <div v-for="region in regionList" :key="getRegionId(region)" class="Editor-UI-tree-section">
        <div class="flex items-center justify-between mb-1">
          <h3 class="Editor-UI-tree-section__title capitalize">{{ region.name }}</h3>
          <UiButton
            v-if="region.blocks.length > 0"
            variant="plain"
            size="sm"
            square
            :tooltip="t('layers.collapseAll')"
            @click="collapseRegion(getRegionId(region))"
          >
            <CollapseAllIcon class="w-3.5 h-3.5" />
          </UiButton>
        </div>

        <div class="space-y-0.5">
          <VueDraggable
            :model-value="region.blocks"
            :animation="200"
            ghost-class="ghost-block"
            chosen-class="chosen-block"
            drag-class="drag-block"
            filter=".is-static"
            @end="(event) => onRegionBlockDragEnd(event, getRegionId(region))"
            @move="onRegionBlockMove"
          >
            <BlockItem v-for="blockId in region.blocks" :key="blockId" :block-id="blockId" :level="0" />
          </VueDraggable>

          <button
            v-if="region.blocks.length === 0"
            type="button"
            class="Editor-UI-add-link"
            @click="addBlockToRegion($event, getRegionId(region))"
          >
            <icon-plus-circle class="w-4 h-4" />
            <span>{{ t('layers.addBlockToRegion') }}</span>
          </button>
        </div>
      </div>
    </div>

    <div
      v-if="
        (hasSelection && alignPropertiesPanel == 'left' && !sidebarCollapsed) ||
        (hasSelection && !isExtraExtraLarge && !sidebarCollapsed)
      "
      class="absolute inset-0 z-10"
    >
      <ConfigurationPanels is-overlay />
    </div>
  </div>
</template>
