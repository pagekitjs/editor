<script setup lang="ts">
import { VueDraggable, type SortableEvent } from 'vue-draggable-plus';
import type { InsertBlockContext } from '../composables/blocks-popover';

const props = defineProps<{
  blockId: any;
  level: number;
  isDragging?: boolean;
}>();

const { t } = useI18n();
const isActive = ref(false);
const {
  block: blockData,
  children,
  hasChildren,
  canHaveChildren,
  nextSibling,
  toggle,
  moveChild,
  schema,
} = useBlock(props.blockId);
const { isExpanded: isExpandedFn, toggleExpanded: toggleExpandedFn } = useLayersPanel();
const { getBlockLabelReactive, getBlockSchemaNameReactive } = useBlockLabel();
const { selectedBlockId, selectBlock } = useSelectedBlock();
const { open: openBlocksPopover } = useBlocksPopover();
const { engine, moveBlock, removeBlock, blocks } = useComposeEngine();

const isSelected = computed(() => selectedBlockId.value === props.blockId);
const isExpanded = computed(() => isExpandedFn(props.blockId));
const isStatic = computed(() => blockData.value?.static === true);
const isRepeated = computed(() => blockData.value?.repeated === true);
const isGhost = computed(() => blockData.value?.ghost === true);

const blockSchemaName = getBlockSchemaNameReactive(props.blockId);
const blockLabel = getBlockLabelReactive(props.blockId);
const blockIcon = computed(() => schema.value?.meta?.icon);

const canInsertNextSibling = computed(() => {
  return !nextSibling.value || nextSibling.value.static !== true;
});

function handleAddFirstChild(event: Event) {
  const button = event.target as HTMLElement;

  const context: InsertBlockContext = {
    parentId: props.blockId,
    index: 0,
  };

  openBlocksPopover({
    anchor: button,
    context,
  });
}

function canAcceptChild(event: any): boolean {
  if (event.related && event.related.classList.contains('is-static')) {
    return false;
  }

  if (!event.drag || !event.target || !event.to) {
    return true;
  }

  const draggedBlockId = event.dragged.getAttribute?.('data-block-id');
  if (!draggedBlockId) {
    return false;
  }

  const draggedBlock = blocks.value[draggedBlockId];
  if (!draggedBlock) {
    return false;
  }

  const targetParentId = event.to?.parentElement?.closest?.('[data-block-id]')?.getAttribute?.('data-block-id');
  if (!targetParentId) {
    return false;
  }

  const targetParentBlock = blocks.value[targetParentId];
  if (!targetParentBlock) {
    return false;
  }

  return engine.getBlocksManager().canBeChild(draggedBlock.type, targetParentBlock.type);
}

function onChildDragEnd(event: SortableEvent) {
  const { oldIndex, newIndex, from, to } = event;

  if (typeof newIndex === 'undefined') {
    return;
  }

  const movedBlockId = event.item?.getAttribute?.('data-block-id');
  if (!movedBlockId) {
    return;
  }

  const isSameContainer = from === to;

  if (isSameContainer && oldIndex === newIndex) {
    return;
  }

  if (isSameContainer) {
    moveChild(movedBlockId, newIndex);
    return;
  }

  const targetParentElement = to?.parentElement?.closest?.('[data-block-id]');
  const targetParentId = targetParentElement?.getAttribute?.('data-block-id');

  if (targetParentId) {
    moveBlock(movedBlockId, {
      targetParentId,
      targetIndex: newIndex,
    });
  }
}

function onChildMove(event: any) {
  return canAcceptChild(event);
}

function remove() {
  removeBlock(props.blockId);
}
</script>

<template>
  <div
    v-if="blockData"
    :class="{ 'bg-ui-surface-hover rounded-lg': isActive, 'is-static': isStatic }"
    :data-block-id="blockData.id"
  >
    <BlockContextMenu :block-id="blockData.id">
      <div
        :data-block-id="blockData.id"
        :data-selected="isSelected ? 'true' : undefined"
        class="block-drag-handle Editor-UI-tree-item group"
        :class="{
          'Editor-UI-tree-item--selected': isSelected,
          'Editor-UI-tree-item--hidden': blockData.disabled || isGhost,
        }"
        @click="selectBlock(blockData.id)"
      >
        <!-- Expand/Collapse -->
        <button
          v-if="canHaveChildren"
          type="button"
          @click.stop="() => toggleExpandedFn(props.blockId)"
          class="w-5 h-5 flex items-center justify-center rounded hover:bg-black/10 transition-colors cursor-pointer shrink-0"
        >
          <icon-chevron-right class="w-3 h-3 transition-transform duration-150" :class="{ 'rotate-90': isExpanded }" />
        </button>
        <div v-else class="w-5 shrink-0" />

        <!-- Block Icon -->
        <div class="w-4 h-4 mr-1 flex items-center justify-center relative shrink-0">
          <icon-cube v-if="isGhost" :class="{ 'group-hover:opacity-0': isStatic }" class="w-4 h-4 transition-opacity" />
          <icon-arrow-path
            v-else-if="isRepeated"
            :class="{ 'group-hover:opacity-0': isStatic }"
            class="w-4 h-4 transition-opacity"
          />
          <span
            v-else-if="blockIcon"
            v-html="blockIcon"
            :class="{ 'group-hover:opacity-0': isStatic }"
            class="[&>svg]:w-4 [&>svg]:h-4 h-4 w-4 transition-opacity"
          />
          <icon-squares-plus v-else :class="{ 'group-hover:opacity-0': isStatic }" class="w-4 h-4 transition-opacity" />
          <icon-lock-closed
            v-if="isStatic"
            class="w-3.5 h-3.5 absolute opacity-0 group-hover:opacity-100 transition-opacity"
          />
        </div>

        <!-- Block Name -->
        <div class="flex-1 flex items-center gap-1 min-w-0">
          <span class="shrink-0 truncate">{{ blockSchemaName }}</span>
          <span
            v-if="blockLabel"
            class="italic truncate text-xs"
            :class="isSelected ? 'opacity-80' : 'text-ui-text-secondary'"
          >
            – {{ blockLabel }}
          </span>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-0.5 shrink-0">
          <button
            type="button"
            @click.stop="() => toggle()"
            class="p-1 rounded hover:bg-black/10 transition-opacity cursor-pointer"
            :class="{ 'opacity-100': blockData.disabled, 'opacity-0 group-hover:opacity-100': !blockData.disabled }"
            :title="blockData.disabled ? t('block.show') : t('block.hide')"
          >
            <icon-eye-slash v-if="blockData.disabled" class="w-3.5 h-3.5" />
            <icon-eye v-else class="w-3.5 h-3.5" />
          </button>

          <button
            v-if="!isStatic"
            type="button"
            @click.stop="() => remove()"
            class="p-1 rounded hover:bg-black/10 transition-opacity opacity-0 group-hover:opacity-100 cursor-pointer"
            :class="!isSelected && 'hover:text-ui-critical'"
            :title="t('block.remove')"
          >
            <icon-trash class="w-3.5 h-3.5" />
          </button>
        </div>
      </div>
    </BlockContextMenu>

    <!-- Child Blocks -->
    <div v-if="canHaveChildren && isExpanded" class="ml-4 pl-2 border-l border-ui-border/60 space-y-0.5 mt-0.5">
      <VueDraggable
        :model-value="blockData.children"
        :animation="200"
        :group="{ name: 'blocks', pull: true, put: canAcceptChild }"
        ghost-class="ghost-block"
        chosen-class="chosen-block"
        drag-class="drag-block"
        filter=".is-static"
        @end="onChildDragEnd"
        @move="onChildMove"
      >
        <BlockItem v-for="child in children" :key="child.id" :block-id="child.id" :level="level + 1" />
      </VueDraggable>

      <button v-if="!hasChildren" type="button" @click="handleAddFirstChild($event)" class="Editor-UI-add-link">
        <icon-plus-circle class="w-4 h-4" />
        <span>{{ t('layers.addBlockToBlock') }}</span>
      </button>
    </div>

    <AddBlockBtn
      :key="`add-block-${blockData.id}`"
      :block-id="blockData.id"
      v-if="canInsertNextSibling"
      @mouseenter="isActive = true"
      @mouseleave="isActive = false"
    />
  </div>
</template>
