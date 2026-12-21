<script setup lang="ts">
const emit = defineEmits<{
  insertBefore: [blockId: string, event: MouseEvent];
  insertAfter: [blockId: string, event: MouseEvent];
  buttonEnter: [blockId: string];
  buttonLeave: [blockId: string];
}>();

const { t } = useI18n();
const { engine, getBlockById } = useComposeEngine();
const { isEnabled, iframeRect, hoveredBlockId, hoveredBlockRect, hoveredParentRect, parentFlexDirection } =
  useInspector();
const { selectedBlockId } = useSelectedBlock();

const isVisible = computed(() => {
  return isEnabled.value && hoveredBlockId.value && hoveredBlockId.value !== selectedBlockId.value;
});

const hoveredBlockInfo = computed(() => {
  if (!hoveredBlockId.value) {
    return { name: t('common.block'), icon: '' };
  }

  const block = getBlockById(hoveredBlockId.value);
  if (!block) {
    return { name: t('common.block'), icon: '' };
  }

  const schema = engine.getBlockSchema(block.type);
  return {
    name: schema?.meta?.name || block.type || t('common.block'),
    icon: schema?.meta?.icon || '',
  };
});

const blockName = computed(() => hoveredBlockInfo.value.name);
const blockIcon = computed(() => hoveredBlockInfo.value.icon);

const isAtTopEdge = computed(() => Boolean(hoveredBlockRect.value && hoveredBlockRect.value.top <= 4));
const isNearTopEdge = computed(() => Boolean(hoveredBlockRect.value && hoveredBlockRect.value.top < 24));
const isAtBottomEdge = computed(() => {
  if (!hoveredBlockRect.value || !iframeRect.value) return false;
  return hoveredBlockRect.value.top + hoveredBlockRect.value.height >= iframeRect.value.height - 4;
});

const parentHighlightStyle = computed(() => {
  if (!hoveredParentRect.value || !iframeRect.value) return {};
  return {
    position: 'absolute' as const,
    left: `${hoveredParentRect.value.left}px`,
    top: `${hoveredParentRect.value.top}px`,
    width: `${hoveredParentRect.value.width}px`,
    height: `${hoveredParentRect.value.height}px`,
  };
});

const mainHighlightStyle = computed(() => {
  if (!hoveredBlockRect.value || !iframeRect.value) return {};
  return {
    position: 'absolute' as const,
    left: `${hoveredBlockRect.value.left}px`,
    top: `${hoveredBlockRect.value.top}px`,
    width: `${hoveredBlockRect.value.width}px`,
    height: `${hoveredBlockRect.value.height}px`,
    borderTopLeftRadius: isAtTopEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
    borderTopRightRadius: isAtTopEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
    borderBottomLeftRadius: isAtBottomEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
    borderBottomRightRadius: isAtBottomEdge.value ? 'var(--editor-ui-radius-lg)' : '0px',
  };
});

const badgeStyle = computed(() => {
  if (isNearTopEdge.value) {
    return {
      top: '0px',
      left: '0px',
      borderTopLeftRadius: isAtTopEdge.value ? 'calc(var(--editor-ui-radius-lg) - 1.5px)' : '0px',
      borderTopRightRadius: '0px',
      borderBottomRightRadius: 'var(--editor-ui-radius-sm)',
      borderBottomLeftRadius: '0px',
    };
  }

  return {
    top: '-22px',
    left: '-1.5px',
    borderTopLeftRadius: 'var(--editor-ui-radius-xs)',
    borderTopRightRadius: 'var(--editor-ui-radius-xs)',
    borderBottomRightRadius: '0px',
    borderBottomLeftRadius: '0px',
  };
});
</script>

<template>
  <div v-if="isVisible" class="absolute top-0 left-0 w-full h-full pointer-events-none z-1000">
    <div
      v-if="hoveredParentRect"
      class="border border-dashed border-ui-border-strong bg-transparent pointer-events-none box-border absolute"
      :style="parentHighlightStyle"
    />

    <div class="Editor-UI-overlay--hover pointer-events-none box-border relative" :style="mainHighlightStyle">
      <!-- Badge: inside top-left when near top edge, outside above border otherwise -->
      <div class="Editor-UI-overlay__badge pointer-events-none absolute" :style="badgeStyle">
        <span
          v-if="blockIcon"
          class="w-3 h-3 flex items-center justify-center [&_svg]:w-full [&_svg]:h-full [&_svg]:fill-current"
          v-html="blockIcon"
        />
        <span>{{ blockName }}</span>
      </div>

      <button
        type="button"
        class="Editor-UI-overlay__insert pointer-events-auto absolute"
        :class="{
          '-top-3 left-1/2 -translate-x-1/2': parentFlexDirection === 'column',
          '-left-3 top-1/2 -translate-y-1/2': parentFlexDirection === 'row',
        }"
        @mouseenter="emit('buttonEnter', hoveredBlockId!)"
        @mouseleave="emit('buttonLeave', hoveredBlockId!)"
        @click.stop="emit('insertBefore', hoveredBlockId!, $event)"
      >
        <icon-plus class="w-3 h-3" />
      </button>

      <button
        type="button"
        class="Editor-UI-overlay__insert pointer-events-auto absolute"
        :class="{
          '-bottom-3 left-1/2 -translate-x-1/2': parentFlexDirection === 'column',
          '-right-3 top-1/2 -translate-y-1/2': parentFlexDirection === 'row',
        }"
        @mouseenter="emit('buttonEnter', hoveredBlockId!)"
        @mouseleave="emit('buttonLeave', hoveredBlockId!)"
        @click.stop="emit('insertAfter', hoveredBlockId!, $event)"
      >
        <icon-plus class="w-3 h-3" />
      </button>
    </div>
  </div>
</template>
