<script setup lang="ts">
import { VueDraggable, type SortableEvent } from 'vue-draggable-plus';
import type { InsertBlockContext } from '../composables/blocks-popover';

const props = defineProps<{
  blockId: any;
  level: number;
  isDragging?: boolean;
  visibleBlockIds?: Set<string> | null;
}>();

const { t } = useI18n();
const isActive = ref(false);
const isRenaming = ref(false);
const renameDraft = ref('');
const renameInputRef = ref<HTMLInputElement>();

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
const isExpanded = computed(() => isExpandedFn(props.blockId) || Boolean(props.visibleBlockIds));
const isStatic = computed(() => blockData.value?.static === true);
const isLocked = computed(() => blockData.value?.locked === true);
const isProtected = computed(() => isStatic.value || isLocked.value);
const isRepeated = computed(() => blockData.value?.repeated === true);
const isGhost = computed(() => blockData.value?.ghost === true);

const blockSchemaName = getBlockSchemaNameReactive(props.blockId);
const blockLabel = getBlockLabelReactive(props.blockId);
const blockIcon = computed(() => schema.value?.meta?.icon);

const visibleChildren = computed(() => {
  if (!props.visibleBlockIds) {
    return children.value;
  }
  return children.value.filter((child) => props.visibleBlockIds!.has(child.id));
});

const visibleChildIds = computed(() => visibleChildren.value.map((child) => child.id));

const canInsertNextSibling = computed(() => {
  return !nextSibling.value || nextSibling.value.static !== true;
});

function startRename() {
  if (!blockData.value || isProtected.value) {
    return;
  }
  renameDraft.value = blockData.value.name || blockLabel.value || '';
  isRenaming.value = true;
  nextTick(() => {
    renameInputRef.value?.focus();
    renameInputRef.value?.select();
  });
}

function commitRename() {
  if (!isRenaming.value) {
    return;
  }
  isRenaming.value = false;
  const trimmed = renameDraft.value.trim();
  if (blockData.value && trimmed !== (blockData.value.name || '')) {
    engine.setBlockName(props.blockId, trimmed);
  }
}

function cancelRename() {
  isRenaming.value = false;
}

function toggleLock() {
  if (!blockData.value || isStatic.value) {
    return;
  }
  const updated = {
    ...blockData.value,
    locked: !blockData.value.locked,
  };
  engine.patchBlocks({ [props.blockId]: updated });
}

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
  if (
    event.related &&
    (event.related.classList.contains('is-static') || event.related.classList.contains('is-locked'))
  ) {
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
  if (!draggedBlock || draggedBlock.locked) {
    return false;
  }

  const targetParentId = event.to?.parentElement?.closest?.('[data-block-id]')?.getAttribute?.('data-block-id');
  if (!targetParentId) {
    return false;
  }

  const targetParentBlock = blocks.value[targetParentId];
  if (!targetParentBlock || targetParentBlock.locked) {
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
  if (isProtected.value) {
    return;
  }
  removeBlock(props.blockId);
}
</script>

<template>
  <div
    v-if="blockData"
    :class="{ 'bg-ui-surface-hover rounded-lg': isActive, 'is-static': isStatic, 'is-locked': isLocked }"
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
          <icon-cube
            v-if="isGhost"
            :class="{ 'group-hover:opacity-0': isProtected }"
            class="w-4 h-4 transition-opacity"
          />
          <icon-arrow-path
            v-else-if="isRepeated"
            :class="{ 'group-hover:opacity-0': isProtected }"
            class="w-4 h-4 transition-opacity"
          />
          <span
            v-else-if="blockIcon"
            v-html="blockIcon"
            :class="{ 'group-hover:opacity-0': isProtected }"
            class="[&>svg]:w-4 [&>svg]:h-4 h-4 w-4 transition-opacity"
          />
          <icon-squares-plus
            v-else
            :class="{ 'group-hover:opacity-0': isProtected }"
            class="w-4 h-4 transition-opacity"
          />
          <icon-lock-closed
            v-if="isProtected"
            class="w-3.5 h-3.5 absolute transition-opacity"
            :class="isLocked ? 'opacity-100 text-amber-500' : 'opacity-0 group-hover:opacity-100'"
          />
        </div>

        <!-- Block Name (double-click to rename) -->
        <div class="flex-1 flex items-center gap-1 min-w-0" @dblclick.stop="startRename">
          <input
            v-if="isRenaming"
            ref="renameInputRef"
            v-model="renameDraft"
            type="text"
            class="w-full text-xs px-1 py-0.5 rounded border border-ui-interactive bg-ui-surface text-ui-text outline-none"
            @click.stop
            @blur="commitRename"
            @keydown.enter.prevent="commitRename"
            @keydown.escape.prevent="cancelRename"
          />
          <template v-else>
            <span class="shrink-0 truncate">{{ blockSchemaName }}</span>
            <span
              v-if="blockLabel"
              class="italic truncate text-xs"
              :class="isSelected ? 'opacity-80' : 'text-ui-text-secondary'"
            >
              – {{ blockLabel }}
            </span>
          </template>
        </div>

        <!-- Action Buttons -->
        <div class="flex items-center gap-0.5 shrink-0">
          <button
            v-if="!isStatic"
            type="button"
            @click.stop="toggleLock"
            class="p-1 rounded hover:bg-black/10 transition-opacity cursor-pointer"
            :class="{ 'opacity-100 text-amber-500': isLocked, 'opacity-0 group-hover:opacity-100': !isLocked }"
            :title="isLocked ? 'Unlock block' : 'Lock block'"
          >
            <icon-lock-closed v-if="isLocked" class="w-3.5 h-3.5" />
            <icon-lock-open v-else class="w-3.5 h-3.5" />
          </button>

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
            v-if="!isProtected"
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
        :model-value="visibleChildIds"
        :animation="200"
        :group="{ name: 'blocks', pull: true, put: canAcceptChild }"
        ghost-class="ghost-block"
        chosen-class="chosen-block"
        drag-class="drag-block"
        filter=".is-static, .is-locked"
        :disabled="Boolean(visibleBlockIds)"
        @end="onChildDragEnd"
        @move="onChildMove"
      >
        <BlockItem
          v-for="child in visibleChildren"
          :key="child.id"
          :block-id="child.id"
          :level="level + 1"
          :visible-block-ids="visibleBlockIds"
        />
      </VueDraggable>

      <button
        v-if="!hasChildren && !visibleBlockIds"
        type="button"
        @click="handleAddFirstChild($event)"
        class="Editor-UI-add-link"
      >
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
