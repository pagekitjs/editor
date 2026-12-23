<script setup lang="ts">
import { Popover, usePopover } from '@ark-ui/vue/popover';
import { Field } from '@ark-ui/vue/field';
import { Tabs } from '@ark-ui/vue/tabs';

import type { InsertBlockContext, BlockSchemaOption, BlockPopoverPromoSlide } from '../composables/blocks-popover';
import type { BlockSchema } from '@pagekitjs/types';

interface Props {
  promoSlides?: BlockPopoverPromoSlide[];
}

const props = defineProps<Props>();

const { t } = useI18n();
const eventBus = useEventBus();
const { engine, insertBlock, insertBlockFromPreset } = useComposeEngine();
const { getAllowedBlockSchemas, expandPresetsToBlockOptions, promoSlides: editorPromoSlides } = useBlocksPopover();
const { setExpanded } = useLayersPanel();
const { blocksDisplayMode, setActiveSidebarPanel, setSidebarCollapsed } = useUI();

const anchorEl = ref<HTMLElement | null>(null);
const anchorRectSnapshot = ref<DOMRect | null>(null);
const insertionContext = ref<InsertBlockContext | null>(null);
const searchQuery = ref('');
const hoveredOption = ref<BlockSchemaOption | null>(null);

const savedBlocks = ref<BlockSchema[]>([]);
const hasSavedBlocks = computed(() => savedBlocks.value.length > 0);

const effectivePromoSlides = computed<BlockPopoverPromoSlide[]>(() =>
  props.promoSlides && props.promoSlides.length > 0 ? props.promoSlides : editorPromoSlides
);

const isValidRect = (rect: DOMRect | null | undefined): rect is DOMRect => {
  return Boolean(rect && (rect.width > 0 || rect.height > 0));
};

const resolveAnchorRect = (): DOMRect | null => {
  if (anchorEl.value?.isConnected) {
    const liveRect = anchorEl.value.getBoundingClientRect();
    if (isValidRect(liveRect)) {
      return liveRect;
    }
  }
  return anchorRectSnapshot.value;
};

const popover = usePopover({
  id: 'blocks-popover',
  portalled: false,
  closeOnInteractOutside: true,
  positioning: {
    placement: 'right',
    strategy: 'fixed',
    gutter: 10,
    slide: true,
    flip: ['right', 'left', 'bottom', 'top'],
    fitViewport: true,
    getAnchorRect: resolveAnchorRect,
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

const handleHoverOption = (option: BlockSchemaOption | null) => {
  hoveredOption.value = option;
};

const handleOpen = async ({ anchor, context }: { anchor: HTMLElement; context?: InsertBlockContext }) => {
  if (blocksDisplayMode.value === 'panel') {
    setActiveSidebarPanel('blocks');
    setSidebarCollapsed(false);
    return;
  }

  const resolvedAnchor = (anchor?.closest?.('button') as HTMLElement | null) ?? anchor;
  anchorEl.value = resolvedAnchor;

  const rect = resolvedAnchor?.getBoundingClientRect?.() ?? null;
  anchorRectSnapshot.value = isValidRect(rect) ? rect : null;

  hoveredOption.value = null;
  insertionContext.value = context || null;

  const anchorOnRightHalf = anchorRectSnapshot.value
    ? anchorRectSnapshot.value.left + anchorRectSnapshot.value.width / 2 > window.innerWidth / 2
    : false;
  const preferredPlacement = anchorOnRightHalf ? 'left' : 'right';

  popover.value.setOpen(true);
  await nextTick();
  popover.value.reposition({ placement: preferredPlacement });
};

const close = () => {
  popover.value.setOpen(false);
  insertionContext.value = null;
  anchorEl.value = null;
  anchorRectSnapshot.value = null;
  hoveredOption.value = null;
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
    <Popover.Positioner class="Editor-UI-popover-positioner">
      <Popover.Content
        class="Editor-UI-popover w-[660px] max-w-[calc(100vw-24px)] h-[520px] max-h-[calc(100vh-24px)] rounded-2xl flex overflow-hidden data-[state=open]:animate-enter data-[state=closed]:animate-exit"
      >
        <!-- Left column: Search, optional tabs, and scrollable category list -->
        <div class="w-[264px] flex-none flex flex-col bg-ui-surface border-r border-ui-border min-h-0">
          <div class="flex-none p-2.5 pb-2">
            <Field.Root class="w-full">
              <div
                class="flex items-center gap-2 h-9 px-2.5 rounded-xl border border-ui-border-input bg-ui-surface transition-colors focus-within:border-ui-focus focus-within:ring-1 focus-within:ring-ui-focus"
              >
                <icon-magnifying-glass class="w-4 h-4 flex-none text-ui-text-secondary" />
                <Field.Input
                  v-model="searchQuery"
                  class="flex-1 min-w-0 bg-transparent border-0 outline-none text-[13px] text-ui-text placeholder:text-ui-text-secondary"
                  :placeholder="t('blocksPopover.searchPlaceholder')"
                />
              </div>
            </Field.Root>
          </div>

          <Tabs.Root
            v-if="hasSavedBlocks"
            class="flex-1 flex flex-col overflow-hidden min-h-0"
            :defaultValue="'blocks'"
          >
            <div class="flex-none px-2.5 pb-2">
              <Tabs.List class="grid grid-cols-2 p-0.5 rounded-xl bg-ui-surface-muted border border-ui-border/60">
                <Tabs.Trigger
                  value="blocks"
                  class="h-7 rounded-[10px] text-[13px] font-medium text-ui-text-secondary transition-all cursor-pointer data-[selected]:bg-ui-surface data-[selected]:text-ui-text data-[selected]:shadow-xs"
                >
                  {{ t('blocksPopover.tabBlocks') }}
                </Tabs.Trigger>
                <Tabs.Trigger
                  value="saved"
                  class="h-7 rounded-[10px] text-[13px] font-medium text-ui-text-secondary transition-all cursor-pointer data-[selected]:bg-ui-surface data-[selected]:text-ui-text data-[selected]:shadow-xs"
                >
                  {{ t('blocksPopover.tabSaved') }}
                </Tabs.Trigger>
              </Tabs.List>
            </div>

            <Tabs.Content value="blocks" class="flex-1 overflow-hidden min-h-0">
              <BlocksList
                :blocks-by-category="filteredBlocksByCategory"
                :search-query="searchQuery"
                :hovered-option="hoveredOption"
                @block-select="handleBlockSelect"
                @block-hover="handleHoverOption"
              />
            </Tabs.Content>
          </Tabs.Root>

          <div v-else class="flex-1 overflow-hidden min-h-0">
            <BlocksList
              :blocks-by-category="filteredBlocksByCategory"
              :search-query="searchQuery"
              :hovered-option="hoveredOption"
              @block-select="handleBlockSelect"
              @block-hover="handleHoverOption"
            />
          </div>
        </div>

        <!-- Right column: Block hover preview OR extendable promo showcase -->
        <div class="flex-1 min-w-0 bg-ui-surface-muted flex flex-col overflow-hidden">
          <div v-if="hoveredOption" class="h-full w-full flex flex-col items-center justify-center p-6 gap-4">
            <div class="text-center space-y-1 max-w-[300px]">
              <h3 class="text-[16px] font-semibold text-ui-text leading-snug">
                {{ hoveredOption.name }}
              </h3>
              <p v-if="hoveredOption.description" class="text-[12.5px] text-ui-text-secondary leading-relaxed">
                {{ hoveredOption.description }}
              </p>
            </div>

            <div
              class="w-full max-w-[300px] aspect-[16/11] rounded-2xl bg-ui-surface border border-ui-border overflow-hidden flex items-center justify-center shadow-sm"
            >
              <img
                v-if="hoveredOption.previewImageUrl"
                :src="hoveredOption.previewImageUrl"
                :alt="`Preview of ${hoveredOption.name}`"
                class="w-full h-full object-contain"
              />
              <div
                v-else
                class="flex flex-col items-center justify-center gap-2 text-center text-ui-text-secondary p-4"
              >
                <div
                  class="w-10 h-10 rounded-xl bg-ui-surface-muted border border-ui-border flex items-center justify-center text-ui-icon [&_svg]:w-5 [&_svg]:h-5"
                  v-html="hoveredOption.icon || ''"
                />
                <div class="text-xs">{{ t('blocksPopover.noPreviewAvailable') }}</div>
                <div class="font-mono text-[11px] opacity-70">{{ hoveredOption.blockType }}</div>
              </div>
            </div>
          </div>

          <slot v-else name="promo" :slides="effectivePromoSlides">
            <BlocksPopoverPromo :slides="effectivePromoSlides" />
          </slot>
        </div>
      </Popover.Content>
    </Popover.Positioner>
  </Popover.RootProvider>
</template>
