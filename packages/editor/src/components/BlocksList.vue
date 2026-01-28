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
  <div v-if="Object.keys(blocksByCategory).length === 0" class="text-center text-gray-200 py-8">
    <p v-if="searchQuery.trim()">{{ t('blocksPopover.noBlocksFound') }} "{{ searchQuery }}"</p>
    <p v-else>{{ t('blocksPopover.noBlocksAvailable') }}</p>
  </div>
  <div v-else class="h-full flex">
    <div class="w-60 border-r border-neutral-700 overflow-y-auto">
      <Accordion.Root class="w-full" :defaultValue="sortedCategories" multiple>
        <Accordion.Item
          v-for="category in sortedCategories"
          :key="category"
          :value="category"
          class="border-b border-neutral-700 last:border-b-0"
        >
          <Accordion.ItemTrigger
            class="flex w-full items-center justify-between px-3 py-2 text-left hover:bg-neutral-700 transition-colors"
          >
            <span class="text-xs font-medium text-gray-200">{{ category }}</span>
            <Accordion.ItemIndicator class="transition-transform duration-200">
              <icon-chevron-down class="w-3 h-3 text-gray-200" />
            </Accordion.ItemIndicator>
          </Accordion.ItemTrigger>
          <Accordion.ItemContent class="overflow-hidden">
            <div class="grid grid-cols-3 pb-1 gap-2 px-2">
              <button
                v-for="option in blocksByCategory[category]"
                :key="option.blockType + '-' + (option.presetIndex ?? 'default')"
                @click="emit('blockSelect', option)"
                @mouseenter="handleHover(option)"
                @mouseleave="clearHover"
                class="flex flex-col items-center rounded-sm gap-1 px-3 py-2 w-full hover:bg-neutral-600 transition-colors text-left"
                :class="{ 'bg-neutral-600': hoveredOption === option }"
              >
                <div
                  class="flex-none w-10 h-10 flex items-center justify-center text-gray-200 text-sm"
                  v-html="option.icon || ''"
                ></div>
                <!-- <div class="flex-1 min-w-0"> -->
                <div class="text-center text-xs text-gray-200">
                  {{ option.name }}
                </div>
                <!-- </div> -->
              </button>
            </div>
          </Accordion.ItemContent>
        </Accordion.Item>
      </Accordion.Root>
    </div>

    <div class="flex-1 p-2 bg-neutral-800">
      <div v-if="hoveredOption" class="h-full flex flex-col">
        <div class="flex items-start gap-2 mb-2">
          <div
            class="flex-none w-12 h-12 flex items-center justify-center text-gray-200 text-2xl rounded border border-neutral-600"
            v-html="hoveredOption.icon || ''"
          ></div>
          <div class="flex-1">
            <h3 class="font-semibold text-base text-gray-200">{{ hoveredOption.name }}</h3>
            <p v-if="hoveredOption.description" class="text-xs text-gray-600">
              {{ hoveredOption.description }}
            </p>
          </div>
        </div>

        <div class="flex-1 rounded overflow-hidden flex items-center justify-center">
          <img
            v-if="hoveredOption.previewImageUrl"
            :src="hoveredOption.previewImageUrl"
            :alt="`Preview of ${hoveredOption.name}`"
            class="w-full h-full object-contain"
          />
          <div v-else class="text-center text-gray-200 text-sm p-4">
            <div class="mb-2">{{ t('blocksPopover.noPreviewAvailable') }}</div>
            <div class="text-xs">{{ hoveredOption.blockType }}</div>
          </div>
        </div>
      </div>
      <div v-else class="h-full flex items-center justify-center text-gray-200 text-sm">
        {{ t('blocksPopover.hoverToSeeDetails') }}
      </div>
    </div>
  </div>
</template>
