<script setup lang="ts">
import { VueDraggable, type SortableEvent } from 'vue-draggable-plus';
import { getRegionId } from '@pagekitjs/core';
import CollapseAllIcon from './CollapseAllIcon.vue';
import type { InsertBlockContext } from '../composables/blocks-popover';

const { t } = useI18n();
const { regions, blocks, moveBlock } = useComposeEngine();
const { collapseRegion, expandAncestors } = useLayersPanel();
const { open: openBlocksPopover } = useBlocksPopover();
const eventBus = useEventBus();
const { isExtraExtraLarge } = useBreakpoints();
const { hasSelection } = useSelectedBlock();
const { sidebarCollapsed, alignPropertiesPanel } = useUI();

const searchQuery = ref('');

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

const normalizedQuery = computed(() => searchQuery.value.trim().toLowerCase());

/**
 * Set of block IDs that match the current search query, plus all their ancestors
 * so tree context stays intact while filtering.
 */
const matchingBlockIds = computed<Set<string> | null>(() => {
  const q = normalizedQuery.value;
  if (!q) {
    return null;
  }

  const matches = new Set<string>();
  const allBlocks = blocks.value || {};

  const includeWithAncestors = (blockId: string) => {
    let current: string | undefined = blockId;
    while (current && !matches.has(current)) {
      matches.add(current);
      current = allBlocks[current]?.parentId;
    }
  };

  for (const [id, block] of Object.entries(allBlocks)) {
    const name = (block.name || '').toLowerCase();
    const type = (block.type || '').toLowerCase();
    const semanticId = (block.semanticId || '').toLowerCase();

    if (name.includes(q) || type.includes(q) || semanticId.includes(q) || id.toLowerCase().includes(q)) {
      includeWithAncestors(id);
    }
  }

  return matches;
});

function visibleRegionBlocks(blockIds: string[]): string[] {
  const filter = matchingBlockIds.value;
  if (!filter) {
    return blockIds;
  }
  return blockIds.filter((id) => filter.has(id));
}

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
  if (
    event.related &&
    (event.related.classList.contains('is-static') || event.related.classList.contains('is-locked'))
  ) {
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
    <div class="Editor-UI-panel__header space-y-2">
      <h2 class="Editor-UI-panel__title">{{ t('layers.header') }}</h2>
      <div class="relative">
        <input
          v-model="searchQuery"
          type="search"
          placeholder="Search layers..."
          class="w-full text-xs px-2.5 py-1.5 rounded-md border border-ui-border bg-ui-surface text-ui-text placeholder:text-ui-text-secondary outline-none focus:border-ui-interactive"
        />
      </div>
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
            :model-value="visibleRegionBlocks(region.blocks)"
            :animation="200"
            ghost-class="ghost-block"
            chosen-class="chosen-block"
            drag-class="drag-block"
            filter=".is-static, .is-locked"
            :disabled="Boolean(normalizedQuery)"
            @end="(event) => onRegionBlockDragEnd(event, getRegionId(region))"
            @move="onRegionBlockMove"
          >
            <BlockItem
              v-for="blockId in visibleRegionBlocks(region.blocks)"
              :key="blockId"
              :block-id="blockId"
              :level="0"
              :visible-block-ids="matchingBlockIds"
            />
          </VueDraggable>

          <button
            v-if="region.blocks.length === 0 && !normalizedQuery"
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
