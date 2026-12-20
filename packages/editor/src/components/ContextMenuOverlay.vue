<script setup lang="ts">
import type { ContextMenuItem } from '@pagekitjs/types';

const { state, close, selectItem } = useContextMenu();
const { iframeRect } = useInspector();

const menuRef = ref<HTMLElement>();

const isVisible = computed(() => state.isOpen && state.items.length > 0);

// Calculate menu position relative to the preview canvas
const menuStyle = computed(() => {
  if (!isVisible.value || !iframeRect.value) {
    return { display: 'none' };
  }

  const { x, y } = state.position;
  const canvasRect = iframeRect.value;

  // Position relative to the iframe within the canvas
  // The position from preview is relative to the iframe viewport
  const left = canvasRect.left + x;
  const top = canvasRect.top + y;

  return {
    position: 'fixed' as const,
    left: `${left}px`,
    top: `${top}px`,
    zIndex: 9999,
  };
});

// Close on click outside
function handleClickOutside(event: MouseEvent) {
  if (menuRef.value && !menuRef.value.contains(event.target as Node)) {
    close();
  }
}

// Close on escape key
function handleKeydown(event: KeyboardEvent) {
  if (event.key === 'Escape') {
    close();
  }
}

// Setup/cleanup event listeners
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

function getItemClass(item: ContextMenuItem) {
  const baseClass = 'flex items-center gap-2 px-3 py-1.5 text-sm cursor-pointer';

  if (item.separator) {
    return 'h-px bg-neutral-700 my-1';
  }

  if (item.disabled) {
    return `${baseClass} text-gray-500 cursor-not-allowed`;
  }

  if (item.id === 'remove') {
    return `${baseClass} text-red-400 hover:bg-red-900/30`;
  }

  return `${baseClass} text-gray-200 hover:bg-neutral-700`;
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-opacity duration-100 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-75 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
    >
      <div
        v-if="isVisible"
        ref="menuRef"
        class="bg-neutral-800 rounded-lg shadow-xl border border-neutral-700 min-w-[180px] py-1 overflow-hidden"
        :style="menuStyle"
      >
        <template v-for="item in state.items" :key="item.id">
          <!-- Separator -->
          <div v-if="item.separator" class="h-px bg-neutral-700 my-1" />

          <!-- Regular item -->
          <div v-else :class="getItemClass(item)" @click="handleItemClick(item)">
            <!-- Icon placeholder -->
            <span v-if="item.icon" class="w-4 h-4 flex items-center justify-center" v-html="item.icon" />
            <span v-else class="w-4" />

            <!-- Label -->
            <span class="flex-1">{{ item.label }}</span>

            <!-- Shortcut -->
            <span v-if="item.shortcut" class="text-xs text-gray-500 ml-4">{{ item.shortcut }}</span>

            <!-- Submenu indicator -->
            <span v-if="item.children?.length" class="text-gray-500">
              <svg class="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 5l7 7-7 7" />
              </svg>
            </span>
          </div>
        </template>
      </div>
    </Transition>
  </Teleport>
</template>
