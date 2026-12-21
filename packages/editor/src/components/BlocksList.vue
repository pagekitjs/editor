<script setup lang="ts">
import { Accordion } from '@ark-ui/vue/accordion';
import type { BlockSchemaOption } from '../composables/blocks-popover';

interface Props {
  blocksByCategory: Record<string, BlockSchemaOption[]>;
  searchQuery: string;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  blockSelect: [option: BlockSchemaOption];
}>();

const { t } = useI18n();

const sortedCategories = computed(() => {
  return Object.keys(props.blocksByCategory).sort((a, b) => a.localeCompare(b));
});

const hoveredOption = ref<BlockSchemaOption | null>(null);

const handleHover = (option: BlockSchemaOption) => {
  hoveredOption.value = option;
};

const clearHover = () => {
  hoveredOption.value = null;
};
</script>

<template>
  <div v-if="Object.keys(blocksByCategory).length === 0" class="text-center text-ui-text-secondary py-8 text-xs">
    <p v-if="searchQuery.trim()">{{ t('blocksPopover.noBlocksFound') }} "{{ searchQuery }}"</p>
    <p v-else>{{ t('blocksPopover.noBlocksAvailable') }}</p>
  </div>
  <div v-else class="h-full flex">
    <div class="w-60 border-r border-ui-border overflow-y-auto">
      <Accordion.Root class="w-full" :defaultValue="sortedCategories" multiple>
        <Accordion.Item
          v-for="category in sortedCategories"
          :key="category"
          :value="category"
          class="Editor-UI-accordion__item last:border-b-0"
        >
          <Accordion.ItemTrigger class="Editor-UI-accordion__trigger py-2! px-3! text-xs!">
            <span>{{ category }}</span>
            <Accordion.ItemIndicator
              class="transition-transform duration-200 data-[state=open]:rotate-180 text-ui-icon"
            >
              <icon-chevron-down class="w-3.5 h-3.5" />
            </Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent class="overflow-hidden">
            <div class="grid grid-cols-3 pb-2 gap-1.5 px-2">
              <button
                v-for="option in blocksByCategory[category]"
                :key="option.blockType + '-' + (option.presetIndex ?? 'default')"
                type="button"
                @click="emit('blockSelect', option)"
                @mouseenter="handleHover(option)"
                @mouseleave="clearHover"
                class="flex flex-col items-center rounded-lg gap-1 px-2 py-2 w-full hover:bg-ui-surface-hover transition-colors cursor-pointer border border-transparent"
                :class="{ 'bg-ui-surface-active border-ui-border': hoveredOption === option }"
              >
                <div
                  class="flex-none w-8 h-8 flex items-center justify-center text-ui-icon text-sm"
                  v-html="option.icon || ''"
                />
                <div class="text-center text-xs text-ui-text truncate w-full">
                  {{ option.name }}
                </div>
              </button>
            </div>
          </Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    </div>

    <div class="flex-1 p-3 bg-ui-surface-muted">
      <div v-if="hoveredOption" class="h-full flex flex-col">
        <div class="flex items-start gap-2.5 mb-3">
          <div
            class="flex-none w-10 h-10 flex items-center justify-center text-ui-icon bg-ui-surface rounded-lg border border-ui-border"
            v-html="hoveredOption.icon || ''"
          />
          <div class="flex-1 min-w-0">
            <h3 class="font-semibold text-sm text-ui-text">{{ hoveredOption.name }}</h3>
            <p v-if="hoveredOption.description" class="text-xs text-ui-text-secondary mt-0.5">
              {{ hoveredOption.description }}
            </p>
          </div>
        </div>

        <div
          class="flex-1 rounded-lg bg-ui-surface border border-ui-border overflow-hidden flex items-center justify-center"
        >
          <img
            v-if="hoveredOption.previewImageUrl"
            :src="hoveredOption.previewImageUrl"
            :alt="`Preview of ${hoveredOption.name}`"
            class="w-full h-full object-contain"
          />
          <div v-else class="text-center text-ui-text-secondary text-xs p-4">
            <div class="mb-1">{{ t('blocksPopover.noPreviewAvailable') }}</div>
            <div class="font-mono text-[11px] opacity-75">{{ hoveredOption.blockType }}</div>
          </div>
        </div>
      </div>
      <div v-else class="h-full flex items-center justify-center text-ui-text-secondary text-xs">
        {{ t('blocksPopover.hoverToSeeDetails') }}
      </div>
    </div>
  </div>
</template>
