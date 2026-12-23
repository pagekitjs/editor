<script setup lang="ts">
import { Accordion } from '@ark-ui/vue/accordion';
import type { BlockSchemaOption } from '../composables/blocks-popover';

interface Props {
  blocksByCategory: Record<string, BlockSchemaOption[]>;
  searchQuery: string;
  hoveredOption?: BlockSchemaOption | null;
}

const props = defineProps<Props>();
const emit = defineEmits<{
  blockSelect: [option: BlockSchemaOption];
  blockHover: [option: BlockSchemaOption | null];
}>();

const { t } = useI18n();

const sortedCategories = computed(() => {
  return Object.keys(props.blocksByCategory).sort((a, b) => a.localeCompare(b));
});

const handleHover = (option: BlockSchemaOption) => {
  emit('blockHover', option);
};

const clearHover = () => {
  emit('blockHover', null);
};
</script>

<template>
  <div v-if="Object.keys(blocksByCategory).length === 0" class="text-center text-ui-text-secondary py-10 px-4 text-xs">
    <p v-if="searchQuery.trim()">{{ t('blocksPopover.noBlocksFound') }} "{{ searchQuery }}"</p>
    <p v-else>{{ t('blocksPopover.noBlocksAvailable') }}</p>
  </div>
  <div v-else class="h-full overflow-y-auto Editor-UI-scrollbar-thin py-1.5" @mouseleave="clearHover">
    <Accordion.Root class="w-full" :defaultValue="sortedCategories" multiple>
      <Accordion.Item v-for="category in sortedCategories" :key="category" :value="category" class="border-b-0">
        <Accordion.ItemTrigger
          class="w-full flex items-center justify-between px-3.5 py-2 text-[13px] font-semibold text-ui-text hover:bg-ui-surface-hover/60 transition-colors cursor-pointer"
        >
          <span>{{ category }}</span>
          <Accordion.ItemIndicator
            class="transition-transform duration-200 data-[state=open]:rotate-180 text-ui-text-secondary"
          >
            <icon-chevron-down class="w-3.5 h-3.5" />
          </Accordion.ItemIndicator>
        </Accordion.ItemTrigger>
        <Accordion.ItemContent class="overflow-hidden">
          <div class="flex flex-col px-2 pb-2 gap-0.5">
            <button
              v-for="option in blocksByCategory[category]"
              :key="option.blockType + '-' + (option.presetIndex ?? 'default')"
              type="button"
              @click="emit('blockSelect', option)"
              @mouseenter="handleHover(option)"
              @focus="handleHover(option)"
              class="flex items-center gap-2.5 w-full px-2.5 py-1.5 rounded-lg text-left transition-colors cursor-pointer"
              :class="
                hoveredOption === option
                  ? 'bg-ui-surface-active text-ui-text'
                  : 'text-ui-text hover:bg-ui-surface-hover'
              "
            >
              <span
                class="flex-none w-4 h-4 flex items-center justify-center text-ui-icon [&_svg]:w-4 [&_svg]:h-4 [&_svg]:fill-current"
                v-html="option.icon || ''"
              />
              <span class="text-[13px] leading-snug truncate flex-1">
                {{ option.name }}
              </span>
            </button>
          </div>
        </Accordion.ItemContent>
      </Accordion.Item>
    </Accordion.Root>
  </div>
</template>
