<script setup lang="ts">
import { Popover, usePopover } from '@ark-ui/vue/popover';
import { Field } from '@ark-ui/vue/field';
import { Tabs } from '@ark-ui/vue/tabs';

import type { InsertBlockContext, BlockSchemaOption } from '../composables/blocks-popover';
import type { BlockSchema } from '@pagekitjs/types';

const { t } = useI18n();
const eventBus = useEventBus();
const { engine, insertBlock, insertBlockFromPreset } = useComposeEngine();
const { getAllowedBlockSchemas, expandPresetsToBlockOptions } = useBlocksPopover();
const { setExpanded } = useLayersPanel();
const { blocksDisplayMode, setActiveSidebarPanel, setSidebarCollapsed } = useUI();

const anchorEl = ref<HTMLElement | null>(null);
const insertionContext = ref<InsertBlockContext | null>(null);
const searchQuery = ref('');

const savedBlocks = ref<BlockSchema[]>([]);
const hasSavedBlocks = computed(() => savedBlocks.value.length > 0);

const popover = usePopover({
  id: 'blocks-popover',
  portalled: false,
  closeOnInteractOutside: true,
  positioning: {
    placement: 'left-start',
    strategy: 'fixed',
    slide: true,
    offset: { crossAxis: -32 },
    flip: ['left', 'right'],
    fitViewport: true,
    getAnchorRect: () => anchorEl.value?.getBoundingClientRect() ?? null,
  },
});

const filteredBlockSchemas = computed(() => {
  if (!insertionContext.value) {
    return [];
  }

  const schemas = getAllowedBlockSchemas(insertionContext.value);
  return expandPresetsToBlockOptions(schemas);
});

const blocksByCategory = computed(() => {
  const categories: Record<string, BlockSchemaOption[]> = {};

  filteredBlockSchemas.value.forEach((option) => {
    const category = option.category || 'Other';

    if (!categories[category]) {
      categories[category] = [];
    }

    categories[category].push(option);
  });

  return categories;
});

const filteredBlocksByCategory = computed(() => {
  const query = searchQuery.value.trim().toLowerCase();

  if (!query) {
    return blocksByCategory.value;
  }

  const filtered: Record<string, BlockSchemaOption[]> = {};

  Object.entries(blocksByCategory.value).forEach(([category, options]) => {
    const matchingOptions = options.filter((option) => {
      const name = option.name.toLowerCase();
      const description = (option.description || '').toLowerCase();
      return name.includes(query) || description.includes(query);
    });

    if (matchingOptions.length > 0) {
      filtered[category] = matchingOptions;
    }
  });

  return filtered;
});

const handleBlockSelect = (option: BlockSchemaOption) => {
  if (!insertionContext.value) {
    return;
  }

  let blockId: string;

  if (option.presetIndex !== undefined) {
    blockId = insertBlockFromPreset(option.blockType, option.presetIndex, {
      parentId: insertionContext.value.parentId,
      regionId: insertionContext.value.regionId,
      index: insertionContext.value.index,
    });
  } else {
    blockId = insertBlock(option.blockType, {
      parentId: insertionContext.value.parentId,
      regionId: insertionContext.value.regionId,
      index: insertionContext.value.index,
    });
  }

  const schema = engine.getBlocksManager().get(option.blockType);

  if (schema?.accepts && schema.accepts.length > 0) {
    setExpanded(blockId, true);
  }

  close();
};

const handleOpen = ({ anchor, context }: { anchor: HTMLElement; context?: InsertBlockContext }) => {
  if (blocksDisplayMode.value === 'panel') {
    setActiveSidebarPanel('blocks');
    setSidebarCollapsed(false);
    return;
  }

  anchorEl.value = anchor;
  insertionContext.value = context || null;
  popover.value.setOpen(true);
  popover.value.reposition();
};

const close = () => {
  popover.value.setOpen(false);
  insertionContext.value = null;
  anchorEl.value = null;
};

onMounted(() => {
  eventBus.on('blocks-popover:open', handleOpen);
  eventBus.on('blocks-popover:close', close);
});

onUnmounted(() => {
  eventBus.off('blocks-popover:open', handleOpen);
  eventBus.off('blocks-popover:close', close);
});
</script>

<template>
  <Popover.RootProvider :value="popover">
    <Popover.Positioner>
      <Popover.Content class="Editor-UI-popover w-160 h-130 flex flex-col overflow-hidden">
        <Field.Root class="flex-none p-2.5 border-b border-ui-border">
          <Field.Input
            v-model="searchQuery"
            class="Editor-UI-input"
            :placeholder="t('blocksPopover.searchPlaceholder')"
          />
        </Field.Root>

        <Tabs.Root v-if="hasSavedBlocks" class="flex-1 flex flex-col overflow-hidden" :defaultValue="'blocks'">
          <Tabs.List class="Editor-UI-tabs__list">
            <Tabs.Trigger value="blocks" class="Editor-UI-tabs__trigger">
              {{ t('blocksPopover.tabBlocks') }}
            </Tabs.Trigger>
            <Tabs.Trigger value="saved" class="Editor-UI-tabs__trigger">
              {{ t('blocksPopover.tabSaved') }}
            </Tabs.Trigger>
          </Tabs.List>

          <Tabs.Content value="blocks" class="flex-1 overflow-hidden">
            <BlocksList
              :blocks-by-category="filteredBlocksByCategory"
              :search-query="searchQuery"
              @block-select="handleBlockSelect"
            />
          </Tabs.Content>
        </Tabs.Root>

        <div v-else class="flex-1 overflow-hidden">
          <BlocksList
            :blocks-by-category="filteredBlocksByCategory"
            :search-query="searchQuery"
            @block-select="handleBlockSelect"
          />
        </div>
      </Popover.Content>
    </Popover.Positioner>
  </Popover.RootProvider>
</template>
