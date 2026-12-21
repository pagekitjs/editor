<script setup lang="ts">
import { getRegionId } from '@pagekitjs/core';
import { Menu } from '@ark-ui/vue';

interface Props {
  isOverlay?: boolean;
}

const props = withDefaults(defineProps<Props>(), {
  isOverlay: false,
});

const { t } = useI18n();
const { engine, moveBlock, duplicateBlock, toggleBlock, removeBlock, setBlockName } = useComposeEngine();
const { selectedBlock, clearSelection } = useSelectedBlock();

const blockDisplayName = computed(() => {
  if (!selectedBlock.value) {
    return '';
  }

  if (selectedBlock.value.name) {
    return selectedBlock.value.name;
  }

  const schema = engine.getBlockSchema(selectedBlock.value.type);
  return schema?.meta?.name || selectedBlock.value.type;
});

const isEditingName = ref(false);
const editingName = ref('');
const nameInputRef = ref<HTMLInputElement | null>(null);

function startEditingName() {
  if (!selectedBlock.value) return;
  editingName.value = blockDisplayName.value;
  isEditingName.value = true;
  nextTick(() => {
    nameInputRef.value?.focus();
    nameInputRef.value?.select();
  });
}

function saveBlockName() {
  if (!selectedBlock.value || !editingName.value.trim()) {
    cancelEditingName();
    return;
  }

  const newName = editingName.value.trim();
  if (newName !== blockDisplayName.value) {
    setBlockName(selectedBlock.value.id, newName);
  }

  isEditingName.value = false;
}

function cancelEditingName() {
  isEditingName.value = false;
  editingName.value = '';
}

function handleNameKeydown(event: KeyboardEvent) {
  if (event.key === 'Enter') {
    event.preventDefault();
    saveBlockName();
  } else if (event.key === 'Escape') {
    event.preventDefault();
    event.stopPropagation();
    cancelEditingName();
  }
}

const blockPositionInfo = computed(() => {
  if (!selectedBlock.value) {
    return null;
  }

  const page = engine.getPage();
  const block = selectedBlock.value;

  for (const region of page.regions) {
    const blockIndex = region.blocks.indexOf(block.id);
    if (blockIndex !== -1) {
      return {
        parentType: 'region',
        parentId: getRegionId(region),
        currentIndex: blockIndex,
        siblingCount: region.blocks.length,
      };
    }
  }

  if (block.parentId) {
    const parentBlock = page.blocks[block.parentId];
    if (parentBlock) {
      const blockIndex = parentBlock.children.indexOf(block.id);
      if (blockIndex !== -1) {
        return {
          parentType: 'block',
          parentId: block.parentId,
          currentIndex: blockIndex,
          siblingCount: parentBlock.children.length,
        };
      }
    }
  }

  return null;
});

const canMoveToPrevious = computed(() => {
  if (!selectedBlock.value || selectedBlock.value?.static) {
    return false;
  }

  return Boolean(blockPositionInfo.value && blockPositionInfo.value.currentIndex > 0);
});

const canMoveToNext = computed(() => {
  if (!selectedBlock.value || selectedBlock.value?.static) {
    return false;
  }

  return Boolean(
    blockPositionInfo.value && blockPositionInfo.value.currentIndex < blockPositionInfo.value.siblingCount - 1
  );
});

function handleDuplicateBlock() {
  duplicateBlock(selectedBlock.value!.id);
}

function handleMoveToNext() {
  if (!selectedBlock.value || !blockPositionInfo.value) {
    return;
  }

  const newIndex = blockPositionInfo.value.currentIndex + 1;

  if (blockPositionInfo.value.parentType === 'region') {
    moveBlock(selectedBlock.value.id, {
      targetRegionId: blockPositionInfo.value.parentId,
      targetIndex: newIndex,
    });
  } else if (blockPositionInfo.value.parentType === 'block') {
    moveBlock(selectedBlock.value.id, {
      targetParentId: blockPositionInfo.value.parentId,
      targetIndex: newIndex,
    });
  }
}

function handleMoveToPrevious() {
  if (!selectedBlock.value || !blockPositionInfo.value) {
    return;
  }

  const newIndex = blockPositionInfo.value.currentIndex - 1;

  if (blockPositionInfo.value.parentType === 'region') {
    moveBlock(selectedBlock.value.id, {
      targetRegionId: blockPositionInfo.value.parentId,
      targetIndex: newIndex,
    });
  } else if (blockPositionInfo.value.parentType === 'block') {
    moveBlock(selectedBlock.value.id, {
      targetParentId: blockPositionInfo.value.parentId,
      targetIndex: newIndex,
    });
  }
}

function handleToggleBlock() {
  if (!selectedBlock.value) {
    return;
  }

  toggleBlock(selectedBlock.value.id);
}

function handleRemoveBlock() {
  if (!selectedBlock.value || selectedBlock.value.static) {
    return;
  }

  removeBlock(selectedBlock.value.id);
  clearSelection();
}
</script>

<template>
  <div v-if="selectedBlock" class="Editor-UI-panel__header">
    <div class="flex items-center gap-1.5 flex-1 min-w-0">
      <!-- Back Button when rendered as left-panel overlay -->
      <UiButton
        v-if="props.isOverlay"
        variant="plain"
        size="sm"
        square
        :tooltip="t('common.close')"
        @click="clearSelection"
      >
        <icon-chevron-left />
      </UiButton>

      <!-- Block Name (editable on click) -->
      <div class="flex-1 min-w-0">
        <input
          v-if="isEditingName"
          ref="nameInputRef"
          v-model="editingName"
          type="text"
          @blur="saveBlockName"
          @keydown="handleNameKeydown"
          class="Editor-UI-input h-7! px-2! font-semibold"
        />
        <button
          v-else
          type="button"
          @click="startEditingName"
          class="Editor-UI-panel__title w-full text-left capitalize px-1.5 py-1 rounded-md hover:bg-ui-surface-hover transition-colors cursor-pointer"
        >
          {{ blockDisplayName }}
        </button>
      </div>
    </div>

    <div class="Editor-UI-panel__actions">
      <!-- Actions Menu -->
      <Menu.Root :positioning="{ strategy: 'fixed', placement: 'bottom-end', gutter: 4 }">
        <Menu.Trigger as-child>
          <UiButton variant="plain" size="sm" square :tooltip="t('header.more')">
            <icon-ellipsis-horizontal />
          </UiButton>
        </Menu.Trigger>
        <Menu.Positioner>
          <Menu.Content class="Editor-UI-menu data-[state=open]:animate-enter data-[state=closed]:animate-exit">
            <Menu.Item
              value="duplicate"
              :disabled="selectedBlock.static"
              @select="handleDuplicateBlock"
              class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
            >
              <icon-document-duplicate class="w-4 h-4" />
              {{ t('block.duplicate') }}
            </Menu.Item>

            <Menu.Item
              value="move-previous"
              :disabled="!canMoveToPrevious"
              @select="handleMoveToPrevious"
              class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
            >
              <icon-arrow-long-left class="w-4 h-4" />
              {{ t('block.moveToPrevious') }}
            </Menu.Item>

            <Menu.Item
              value="move-next"
              :disabled="!canMoveToNext"
              @select="handleMoveToNext"
              class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
            >
              <icon-arrow-long-right class="w-4 h-4" />
              {{ t('block.moveToNext') }}
            </Menu.Item>

            <Menu.Item value="toggle" @select="handleToggleBlock" class="Editor-UI-menu__item">
              <icon-eye v-if="selectedBlock.disabled" class="w-4 h-4" />
              <icon-eye-slash v-else class="w-4 h-4" />
              {{ selectedBlock.disabled ? t('block.enable') : t('block.disable') }}
            </Menu.Item>

            <div class="Editor-UI-menu__separator" />

            <Menu.Item
              value="remove"
              :disabled="selectedBlock.static"
              @select="handleRemoveBlock"
              class="Editor-UI-menu__item Editor-UI-menu__item--danger data-disabled:opacity-45 data-disabled:pointer-events-none"
            >
              <icon-trash class="w-4 h-4" />
              {{ t('block.remove') }}
            </Menu.Item>
          </Menu.Content>
        </Menu.Positioner>
      </Menu.Root>

      <!-- Close / Dismiss Properties Panel -->
      <UiButton
        variant="plain"
        size="sm"
        square
        :tooltip="t('configPanels.close')"
        shortcut="escape"
        @click="clearSelection"
      >
        <icon-x-mark />
      </UiButton>
    </div>
  </div>
</template>
