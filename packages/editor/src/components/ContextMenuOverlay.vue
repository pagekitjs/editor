<script setup lang="ts">
import type { ContextMenuItem } from '@pagekitjs/types';
import { isVueComponent } from '../utils';

function isHtmlOrTextIcon(icon: unknown): icon is string {
  return typeof icon === 'string' && (icon.trim().startsWith('<') || icon.length <= 4);
}

const { state, close, selectItem } = useContextMenu();
const { iframeRect } = useInspector();
const { getFrame } = usePreview();

const menuRef = ref<HTMLElement>();

const isVisible = computed(() => state.isOpen && state.items.length > 0);

const menuStyle = computed(() => {
  if (!isVisible.value) {
    return { display: 'none' };
  }

  const canvasRect = iframeRect.value || getFrame()?.getBoundingClientRect();
  if (!canvasRect) {
    return { display: 'none' };
  }

  const { x, y } = state.position;

  const menuWidth = menuRef.value?.offsetWidth || 210;
  const menuHeight = menuRef.value?.offsetHeight || 280;
  const pad = 8;

  const rawLeft = canvasRect.left + x;
  const rawTop = canvasRect.top + y;

  const left = Math.max(pad, Math.min(rawLeft, window.innerWidth - menuWidth - pad));
  const top = Math.max(pad, Math.min(rawTop, window.innerHeight - menuHeight - pad));

  return {
    position: 'fixed' as const,
    left: `${left}px`,
    top: `${top}px`,
    zIndex: 9999,
  };
});

function handleClickOutside(event: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(event.target as Node)) {
    close();
  }
}

function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    close();
  }
}

watch(isVisible, (visible) => {
  if (visible) {
    document.addEventListener('click', handleClickOutside, true);
    document.addEventListener('keydown', handleKeydown);
  } else {
    document.removeEventListener('click', handleClickOutside, true);
    document.removeEventListener('keydown', handleKeydown);
  }
});

onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside, true);
  document.removeEventListener('keydown', handleKeydown);
});

function handleItemClick(item: ContextMenuItem) {
  if (item.disabled || item.separator) {
    return;
  }
  selectItem(item.id);
}
</script>

<template>
  <Transition
    enter-active-class="transition-opacity duration-100 ease-out"
    enter-from-class="opacity-0"
    enter-to-class="opacity-100"
    leave-active-class="transition-opacity duration-75 ease-in"
    leave-from-class="opacity-100"
    leave-to-class="opacity-0"
  >
    <div v-if="isVisible" ref="menuRef" data-context-menu-overlay class="Editor-UI-menu" :style="menuStyle">
      <template v-for="item in state.items" :key="item.id">
        <div v-if="item.separator" class="Editor-UI-menu__separator" />

        <div
          v-else
          class="Editor-UI-menu__item"
          :class="{
            'Editor-UI-menu__item--danger': item.id === 'remove',
            'opacity-45 pointer-events-none': item.disabled,
          }"
          @click="handleItemClick(item)"
        >
          <component v-if="item.icon && isVueComponent(item.icon)" :is="item.icon" class="w-4 h-4 shrink-0" />
          <span
            v-else-if="item.icon && isHtmlOrTextIcon(item.icon)"
            class="w-4 h-4 flex items-center justify-center shrink-0"
            v-html="item.icon"
          />
          <component v-else-if="item.icon" :is="item.icon" class="w-4 h-4 shrink-0" />
          <span v-else class="w-4 shrink-0" />

          <span class="flex-1">{{ item.label }}</span>

          <span v-if="item.shortcut" class="text-xs text-ui-text-secondary ml-4">{{ item.shortcut }}</span>

          <span v-if="item.children?.length" class="text-ui-text-secondary">
            <icon-chevron-right class="w-3.5 h-3.5" />
          </span>
        </div>
      </template>
    </div>
  </Transition>
</template>
