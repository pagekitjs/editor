<script setup lang="ts">
import { Accordion } from '@ark-ui/vue/accordion';
import { Field } from '@ark-ui/vue/field';
import type { InsertBlockContext, BlockSchemaOption } from '../composables/blocks-popover';

const { t } = useI18n();
const eventBus = useEventBus();
const { engine, insertBlock, insertBlockFromPreset } = useComposeEngine();
const { getAllowedBlockSchemas, expandPresetsToBlockOptions } = useBlocksPopover();
const { setExpanded } = useLayersPanel();
const { sidebarCollapsed, alignPropertiesPanel, blocksDisplayMode } = useUI();
const { isExtraExtraLarge } = useBreakpoints();
const { hasSelection } = useSelectedBlock();

const searchQuery = ref('');
const insertionContext = ref<InsertBlockContext>({ regionId: 'main' });
const hoveredOption = ref<BlockSchemaOption | null>(null);

// Get all block schemas (not filtered by context since this is a general panel)
const allBlockSchemas = computed(() => {
  const schemas = getAllowedBlockSchemas(insertionContext.value);
  return expandPresetsToBlockOptions(schemas);
});

const blocksByCategory = computed(() => {
  const categories: Record<string, BlockSchemaOption[]> = {};

  allBlockSchemas.value.forEach((option) => {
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

const sortedCategories = computed(() => {
  return Object.keys(filteredBlocksByCategory.value).sort((a, b) => a.localeCompare(b));
});

const handleHover = (option: BlockSchemaOption) => {
  hoveredOption.value = option;
};

const clearHover = () => {
  hoveredOption.value = null;
};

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

  // Auto-expand blocks that can have children
  const schema = engine.getBlocksManager().get(option.blockType);

  if (schema?.accepts && schema.accepts.length > 0) {
    setExpanded(blockId, true);
  }
};

// Listen for blocks-popover events when in panel mode
const handlePopoverOpen = ({ context }: { anchor: HTMLElement; context?: InsertBlockContext }) => {
  if (blocksDisplayMode.value === 'panel' && context) {
    insertionContext.value = context;
  }
};

onMounted(() => {
  eventBus.on('blocks-popover:open', handlePopoverOpen);
});

onUnmounted(() => {
  eventBus.off('blocks-popover:open', handlePopoverOpen);
});
</script>

<template>
  <div class="h-full flex flex-col overflow-y-hidden relative">
    <div class="flex-none h-9 flex items-center text-gray-200 border-b border-neutral-800 px-4">
      <h2>{{ t('blocksPanel.header') }}</h2>
    </div>

    <Field.Root class="flex-none p-2 border-b border-neutral-800">
      <Field.Input
        v-model="searchQuery"
        class="rounded-lg border border-neutral-700 text-gray-100 w-full text-sm h-8 px-3 focus-visible:ring-2 focus-visible:border-transparent focus-visible:ring-accent focus-visible:outline-none"
        :placeholder="t('blocksPanel.searchPlaceholder')"
      />
    </Field.Root>

    <div class="flex-1 overflow-y-auto">
      <div v-if="Object.keys(filteredBlocksByCategory).length === 0" class="text-center text-gray-200 py-8 px-4">
        <p v-if="searchQuery.trim()">{{ t('blocksPanel.noBlocksFound') }} "{{ searchQuery }}"</p>
        <p v-else>{{ t('blocksPanel.noBlocksAvailable') }}</p>
      </div>

      <Accordion.Root v-else class="w-full" :defaultValue="sortedCategories" multiple>
        <Accordion.Item
          v-for="category in sortedCategories"
          :key="category"
          :value="category"
          class="border-b border-neutral-800 last:border-b-0"
        >
          <Accordion.ItemTrigger
            class="flex w-full items-center justify-between px-4 py-2 text-left hover:bg-neutral-800 transition-colors"
          >
            <span class="text-xs font-medium text-gray-200">{{ category }}</span>
            <Accordion.ItemIndicator class="transition-transform duration-200">
              <icon-chevron-down class="w-3 h-3 text-gray-200" />
            </Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent class="overflow-hidden">
            <div class="grid grid-cols-3 gap-2 px-2 pb-2">
              <button
                v-for="option in filteredBlocksByCategory[category]"
                :key="option.blockType + '-' + (option.presetIndex ?? 'default')"
                @click="handleBlockSelect(option)"
                @mouseenter="handleHover(option)"
                @mouseleave="clearHover"
                class="flex flex-col items-center rounded-md gap-1 px-2 py-2 w-full hover:bg-neutral-700 transition-colors text-left border border-transparent"
                :class="{ 'bg-neutral-700 border-neutral-600': hoveredOption === option }"
              >
                <div
                  class="flex-none w-8 h-8 flex items-center justify-center text-gray-200 text-sm"
                  v-html="option.icon || ''"
                ></div>
                <div class="text-center text-xs text-gray-200 truncate w-full">
                  {{ option.name }}
                </div>
              </button>
            </div>
          </Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    </div>

    <!-- Info section at bottom -->
    <div class="flex-none border-t border-neutral-800 p-2">
      <div v-if="hoveredOption" class="flex items-start gap-2">
        <div
          class="flex-none w-8 h-8 flex items-center justify-center text-gray-200 text-sm rounded border border-neutral-700"
          v-html="hoveredOption.icon || ''"
        ></div>
        <div class="flex-1 min-w-0">
          <h3 class="text-xs font-medium text-gray-200 truncate">{{ hoveredOption.name }}</h3>
          <p v-if="hoveredOption.description" class="text-xs text-gray-600 line-clamp-2">
            {{ hoveredOption.description }}
          </p>
        </div>
      </div>
      <div v-else class="text-center text-xs text-gray-600 py-1">
        {{ t('blocksPanel.clickToInsert') }}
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
