<script setup lang="ts">
interface Props {
  zoomScale?: number;
}

const props = withDefaults(defineProps<Props>(), {
  zoomScale: 1,
});

const { t } = useI18n();
const { state, cancelEdit } = useDirectEdit();
const { iframeRect } = useInspector();

const toolbarRef = ref<HTMLElement>();

const isVisible = computed(() => {
  return state.activeEdit !== null && state.activeEdit.rect && iframeRect.value;
});

// Calculate toolbar position relative to the editing element
const toolbarStyle = computed(() => {
  if (!isVisible.value || !state.activeEdit?.rect || !iframeRect.value) {
    return { display: 'none' };
  }

  const editRect = state.activeEdit.rect;
  const canvasRect = iframeRect.value;
  const zoomScale = props.zoomScale;

  // Position above the editing element
  const toolbarHeight = 36; // Approximate toolbar height
  const margin = 8;

  // Calculate position relative to canvas
  const left = canvasRect.left + editRect.left * zoomScale;
  const top = canvasRect.top + editRect.top * zoomScale - toolbarHeight - margin;

  // If there's not enough space above, position below
  const shouldPositionBelow = top < canvasRect.top;
  const finalTop = shouldPositionBelow ? canvasRect.top + editRect.bottom * zoomScale + margin : top;

  return {
    position: 'fixed' as const,
    left: `${left}px`,
    top: `${finalTop}px`,
    zIndex: 9999,
  };
});

function handleConfirm() {
  // The edit will be confirmed automatically when the element loses focus
  // This is just a visual indicator; the actual blur will trigger the end
  if (state.activeEdit) {
    // We don't cancel, just let the blur handle it
  }
}

function handleCancel() {
  cancelEdit();
}
</script>

<template>
  <Teleport to="body">
    <Transition
      enter-active-class="transition-all duration-100 ease-out"
      enter-from-class="opacity-0 -translate-y-1"
      enter-to-class="opacity-100 translate-y-0"
      leave-active-class="transition-all duration-75 ease-in"
      leave-from-class="opacity-100 translate-y-0"
      leave-to-class="opacity-0 -translate-y-1"
    >
      <div
        v-if="isVisible"
        ref="toolbarRef"
        class="flex items-center gap-1 bg-gray-800 rounded-lg px-2 py-1.5 shadow-xl border border-neutral-700"
        :style="toolbarStyle"
      >
        <!-- Editing indicator -->
        <div class="flex items-center gap-1.5 text-xs text-gray-400 pr-2 border-r border-neutral-700">
          <svg class="w-3.5 h-3.5 text-accent animate-pulse" fill="currentColor" viewBox="0 0 20 20">
            <path
              d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z"
            />
          </svg>
          <span>{{ t('directEdit.editing', 'Editing') }}</span>
        </div>

        <!-- Property name -->
        <div v-if="state.activeEdit" class="text-xs text-gray-300 px-2">
          {{ state.activeEdit.propertyId }}
        </div>

        <!-- Actions -->
        <div class="flex items-center gap-1 pl-2 border-l border-neutral-700">
          <!-- Cancel button -->
          <button
            type="button"
            class="p-1 rounded hover:bg-neutral-700 text-gray-400 hover:text-gray-200 transition-colors"
            :title="t('common.cancel', 'Cancel (Esc)')"
            @click="handleCancel"
          >
            <svg class="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>

          <!-- Confirm hint -->
          <span class="text-[10px] text-gray-500 ml-1">
            {{ t('directEdit.clickOutside', 'Click outside to save') }}
          </span>
        </div>
      </div>
    </Transition>
  </Teleport>
</template>
