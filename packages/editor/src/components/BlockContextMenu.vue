<script setup lang="ts">
import { getRegionId } from '@pagekitjs/core';
import { Menu } from '@ark-ui/vue';

interface Props {
  blockId: string;
}

const props = defineProps<Props>();

const { t } = useI18n();
const { engine, moveBlock, duplicateBlock, toggleBlock, removeBlock } = useComposeEngine();
const { open: openBlocksPopover, getInsertionContext } = useBlocksPopover();
const { block: blockData, nextSibling, previousSibling } = useBlock(props.blockId);
const { copyBlock, canPasteAfter, pasteBlockAfter, hasCopiedBlock, copyBlockAsJSON } = useClipboard();

const isStatic = computed(() => blockData.value?.static === true);
const isRootBlock = computed(() => !blockData.value?.parentId);

const blockPositionInfo = computed(() => {
  if (!blockData.value) {
    return null;
  }

  const page = engine.getPage();
  const block = blockData.value;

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
  if (!blockData.value || isStatic.value) return false;
  return Boolean(blockPositionInfo.value && blockPositionInfo.value.currentIndex > 0);
});

const canMoveToNext = computed(() => {
  if (!blockData.value || isStatic.value) return false;
  return Boolean(
    blockPositionInfo.value && blockPositionInfo.value.currentIndex < blockPositionInfo.value.siblingCount - 1
  );
});

const canInsertBefore = computed(() => !previousSibling.value || previousSibling.value.static !== true);
const canInsertAfter = computed(() => !nextSibling.value || nextSibling.value.static !== true);

const contextTriggerRef = ref<any>(null);

function handleDuplicateBlock() {
  duplicateBlock(props.blockId);
}

function handleToggleBlock() {
  toggleBlock(props.blockId);
}

function handleMoveToPrevious() {
  if (!blockData.value || !blockPositionInfo.value) return;
  const newIndex = blockPositionInfo.value.currentIndex - 1;
  if (blockPositionInfo.value.parentType === 'region') {
    moveBlock(props.blockId, { targetRegionId: blockPositionInfo.value.parentId, targetIndex: newIndex });
  } else {
    moveBlock(props.blockId, { targetParentId: blockPositionInfo.value.parentId, targetIndex: newIndex });
  }
}

function handleMoveToNext() {
  if (!blockData.value || !blockPositionInfo.value) return;
  const newIndex = blockPositionInfo.value.currentIndex + 1;
  if (blockPositionInfo.value.parentType === 'region') {
    moveBlock(props.blockId, { targetRegionId: blockPositionInfo.value.parentId, targetIndex: newIndex });
  } else {
    moveBlock(props.blockId, { targetParentId: blockPositionInfo.value.parentId, targetIndex: newIndex });
  }
}

function handleInsertBefore() {
  if (!contextTriggerRef.value?.$el) return;
  openBlocksPopover({ anchor: contextTriggerRef.value.$el, context: getInsertionContext(props.blockId, 'before') });
}

function handleInsertAfter() {
  if (!contextTriggerRef.value?.$el) return;
  openBlocksPopover({ anchor: contextTriggerRef.value.$el, context: getInsertionContext(props.blockId, 'after') });
}

function handleRemoveBlock() {
  if (!blockData.value || isStatic.value) return;
  removeBlock(props.blockId);
}

const insertBeforeLabel = computed(() =>
  isRootBlock.value ? t('block.insertBlockBefore') : t('block.insertSiblingBefore')
);
const insertAfterLabel = computed(() =>
  isRootBlock.value ? t('block.insertBlockAfter') : t('block.insertSiblingAfter')
);

function handleCopyBlock() {
  copyBlock(props.blockId);
}

const isPasteEnabled = computed(() => hasCopiedBlock.value && canPasteAfter(props.blockId));

function handlePasteAfter() {
  pasteBlockAfter(props.blockId);
}

function handleCopyAsJSON() {
  copyBlockAsJSON(props.blockId);
}
</script>

<template>
  <Menu.Root v-if="blockData">
    <Menu.ContextTrigger ref="contextTriggerRef" as-child>
      <slot />
    </Menu.ContextTrigger>
    <Menu.Positioner>
      <Menu.Content class="Editor-UI-menu data-[state=open]:animate-enter data-[state=closed]:animate-exit">
        <Menu.Item value="copy" @select="handleCopyBlock" class="Editor-UI-menu__item">
          <icon-clipboard-document class="w-4 h-4" />
          {{ t('block.copy') }}
        </Menu.Item>

        <Menu.Item
          value="paste-after"
          :disabled="!isPasteEnabled"
          @select="handlePasteAfter"
          class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
        >
          <icon-clipboard class="w-4 h-4" />
          {{ t('block.pasteAfter') }}
        </Menu.Item>

        <Menu.Item
          value="duplicate"
          :disabled="isStatic"
          @select="handleDuplicateBlock"
          class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
        >
          <icon-document-duplicate class="w-4 h-4" />
          {{ t('block.duplicate') }}
        </Menu.Item>

        <Menu.Item value="toggle" @select="handleToggleBlock" class="Editor-UI-menu__item">
          <icon-eye v-if="blockData.disabled" class="w-4 h-4" />
          <icon-eye-slash v-else class="w-4 h-4" />
          {{ blockData.disabled ? t('block.enable') : t('block.disable') }}
        </Menu.Item>

        <Menu.Separator class="Editor-UI-menu__separator" />

        <Menu.Item
          value="move-previous"
          :disabled="!canMoveToPrevious"
          @select="handleMoveToPrevious"
          class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
        >
          <icon-arrow-long-up class="w-4 h-4" />
          {{ t('block.moveToPrevious') }}
        </Menu.Item>

        <Menu.Item
          value="move-next"
          :disabled="!canMoveToNext"
          @select="handleMoveToNext"
          class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
        >
          <icon-arrow-long-down class="w-4 h-4" />
          {{ t('block.moveToNext') }}
        </Menu.Item>

        <Menu.Separator class="Editor-UI-menu__separator" />

        <Menu.Item
          value="insert-before"
          :disabled="!canInsertBefore"
          @select="handleInsertBefore"
          class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
        >
          <icon-arrow-up-on-square class="w-4 h-4" />
          {{ insertBeforeLabel }}
        </Menu.Item>

        <Menu.Item
          value="insert-after"
          :disabled="!canInsertAfter"
          @select="handleInsertAfter"
          class="Editor-UI-menu__item data-disabled:opacity-45 data-disabled:pointer-events-none"
        >
          <icon-arrow-down-on-square class="w-4 h-4" />
          {{ insertAfterLabel }}
        </Menu.Item>

        <Menu.Separator class="Editor-UI-menu__separator" />

        <Menu.Item value="copy-as-json" @select="handleCopyAsJSON" class="Editor-UI-menu__item">
          <icon-code-bracket class="w-4 h-4" />
          {{ t('block.copyAsJson') }}
        </Menu.Item>

        <Menu.Item
          value="remove"
          :disabled="isStatic"
          @select="handleRemoveBlock"
          class="Editor-UI-menu__item Editor-UI-menu__item--danger data-disabled:opacity-45 data-disabled:pointer-events-none"
        >
          <icon-trash class="w-4 h-4" />
          {{ t('block.remove') }}
        </Menu.Item>
      </Menu.Content>
    </Menu.Positioner>
  </Menu.Root>
</template>
