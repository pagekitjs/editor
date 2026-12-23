<script setup lang="ts">
import { Accordion } from '@ark-ui/vue/accordion';
import { Field } from '@ark-ui/vue/field';
import ListBulletIcon from '~icons/heroicons/list-bullet';
import Squares2X2Icon from '~icons/heroicons/squares-2x2';
import type { InsertBlockContext, BlockSchemaOption } from '../composables/blocks-popover';

const { t } = useI18n();
const eventBus = useEventBus();
const { engine, insertBlock, insertBlockFromPreset } = useComposeEngine();
const { getAllowedBlockSchemas, expandPresetsToBlockOptions } = useBlocksPopover();
const { setExpanded } = useLayersPanel();
const { sidebarCollapsed, alignPropertiesPanel, blocksDisplayMode } = useUI();
const { isExtraExtraLarge } = useBreakpoints();
const { hasSelection } = useSelectedBlock();

const VIEW_MODE_STORAGE_KEY = 'pagekit:blocks-panel:view-mode';
type BlocksViewMode = 'grid' | 'list';

function loadViewMode(): BlocksViewMode {
  if (typeof window === 'undefined' || !window.localStorage) {
    return 'grid';
  }

  try {
    const saved = window.localStorage.getItem(VIEW_MODE_STORAGE_KEY);
    return saved === 'list' || saved === 'grid' ? saved : 'grid';
  } catch {
    return 'grid';
  }
}

function saveViewMode(mode: BlocksViewMode) {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage quota or privacy-mode errors
  }
}

const searchQuery = ref('');
const viewMode = ref<BlocksViewMode>(loadViewMode());
const insertionContext = ref<InsertBlockContext>({ regionId: 'main' });
const hoveredOption = ref<BlockSchemaOption | null>(null);

const setViewMode = (mode: BlocksViewMode) => {
  viewMode.value = mode;
  saveViewMode(mode);
};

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

  const schema = engine.getBlocksManager().get(option.blockType);

  if (schema?.accepts && schema.accepts.length > 0) {
    setExpanded(blockId, true);
  }
};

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
  <div class="h-full flex flex-col overflow-hidden relative">
    <div class="Editor-UI-panel__header">
      <h2 class="Editor-UI-panel__title">{{ t('blocksPanel.header') }}</h2>
      <div class="Editor-UI-panel__actions">
        <div
          class="inline-flex items-center p-0.5 rounded-lg bg-ui-surface-muted border border-ui-border/60"
          role="group"
          aria-label="Blocks view mode"
        >
          <button
            type="button"
            class="w-6 h-6 inline-flex items-center justify-center rounded-md transition-all cursor-pointer"
            :class="
              viewMode === 'list' ? 'bg-ui-surface text-ui-text shadow-xs' : 'text-ui-text-secondary hover:text-ui-text'
            "
            title="List view"
            aria-label="List view"
            :aria-pressed="viewMode === 'list'"
            @click="setViewMode('list')"
          >
            <ListBulletIcon class="w-3.5 h-3.5" />
          </button>
          <button
            type="button"
            class="w-6 h-6 inline-flex items-center justify-center rounded-md transition-all cursor-pointer"
            :class="
              viewMode === 'grid' ? 'bg-ui-surface text-ui-text shadow-xs' : 'text-ui-text-secondary hover:text-ui-text'
            "
            title="Grid view"
            aria-label="Grid view"
            :aria-pressed="viewMode === 'grid'"
            @click="setViewMode('grid')"
          >
            <Squares2X2Icon class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </div>

    <Field.Root class="flex-none p-2.5 border-b border-ui-border">
      <Field.Input v-model="searchQuery" class="Editor-UI-input" :placeholder="t('blocksPanel.searchPlaceholder')" />
    </Field.Root>

    <div class="Editor-UI-panel__body">
      <div
        v-if="Object.keys(filteredBlocksByCategory).length === 0"
        class="text-center text-ui-text-secondary py-8 px-4 text-xs"
      >
        <p v-if="searchQuery.trim()">{{ t('blocksPanel.noBlocksFound') }} "{{ searchQuery }}"</p>
        <p v-else>{{ t('blocksPanel.noBlocksAvailable') }}</p>
      </div>

      <Accordion.Root v-else class="w-full" :defaultValue="sortedCategories" multiple>
        <Accordion.Item
          v-for="category in sortedCategories"
          :key="category"
          :value="category"
          class="Editor-UI-accordion__item last:border-b-0"
        >
          <Accordion.ItemTrigger class="Editor-UI-accordion__trigger py-2.5! px-3.5! text-xs!">
            <span>{{ category }}</span>
            <Accordion.ItemIndicator
              class="transition-transform duration-200 data-[state=open]:rotate-180 text-ui-icon"
            >
              <icon-chevron-down class="w-3.5 h-3.5" />
            </Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent class="overflow-hidden">
            <div v-if="viewMode === 'grid'" class="grid grid-cols-2 gap-1.5 px-2.5 pb-2.5">
              <button
                v-for="option in filteredBlocksByCategory[category]"
                :key="option.blockType + '-' + (option.presetIndex ?? 'default')"
                type="button"
                @click="handleBlockSelect(option)"
                @mouseenter="handleHover(option)"
                @mouseleave="clearHover"
                class="flex flex-col items-center rounded-lg gap-1 px-2 py-2.5 w-full hover:bg-ui-surface-hover transition-colors cursor-pointer border border-transparent"
                :class="{ 'bg-ui-surface-active border-ui-border': hoveredOption === option }"
              >
                <div
                  class="flex-none size-7 flex items-center justify-center text-ui-icon text-sm"
                  v-html="option.icon || ''"
                />
                <div class="text-center text-xs text-ui-text truncate w-full">
                  {{ option.name }}
                </div>
              </button>
            </div>
            <div v-else class="flex flex-col gap-0.5 px-2 pb-2">
              <button
                v-for="option in filteredBlocksByCategory[category]"
                :key="option.blockType + '-' + (option.presetIndex ?? 'default')"
                type="button"
                @click="handleBlockSelect(option)"
                @mouseenter="handleHover(option)"
                @mouseleave="clearHover"
                class="flex items-center gap-2.5 w-full px-2.5 py-1.5 rounded-lg text-left hover:bg-ui-surface-hover transition-colors cursor-pointer border border-transparent"
                :class="{ 'bg-ui-surface-active border-ui-border': hoveredOption === option }"
              >
                <span
                  class="flex-none w-4 h-4 flex items-center justify-center text-ui-icon [&_svg]:w-4 [&_svg]:h-4"
                  v-html="option.icon || ''"
                />
                <span class="text-[13px] leading-snug text-ui-text truncate flex-1">
                  {{ option.name }}
                </span>
              </button>
            </div>
          </Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    </div>

    <!-- Info section at bottom -->
    <div class="flex-none border-t border-ui-border p-2.5 bg-ui-surface-muted/60">
      <div v-if="hoveredOption" class="flex items-start gap-2">
        <div
          class="flex-none w-8 h-8 flex items-center justify-center text-ui-icon bg-ui-surface text-sm rounded-md border border-ui-border"
          v-html="hoveredOption.icon || ''"
        />
        <div class="flex-1 min-w-0">
          <h3 class="text-xs font-semibold text-ui-text truncate">{{ hoveredOption.name }}</h3>
          <p v-if="hoveredOption.description" class="text-[11px] text-ui-text-secondary line-clamp-2 mt-0.5">
            {{ hoveredOption.description }}
          </p>
        </div>
      </div>
      <div v-else class="text-center text-xs text-ui-text-secondary py-1">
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
